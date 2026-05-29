-- =============================================
-- Invoice Management System — Database Migration
-- Supabase PostgreSQL
-- =============================================

-- -----------------------------------------
-- 1. TABLES
-- -----------------------------------------

-- Profiles (linked to auth.users via trigger)
CREATE TABLE IF NOT EXISTS public.profiles (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    role        TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    email       TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Clients
CREATE TABLE IF NOT EXISTS public.clients (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    email       TEXT DEFAULT '',
    phone       TEXT DEFAULT '',
    address     TEXT DEFAULT '',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Products
CREATE TABLE IF NOT EXISTS public.products (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    name        TEXT NOT NULL,
    description TEXT DEFAULT '',
    price       NUMERIC(10,2) NOT NULL CHECK (price >= 0),
    stock       INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Invoices
CREATE TABLE IF NOT EXISTS public.invoices (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id     UUID NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
    client_id   UUID NOT NULL REFERENCES public.clients(id) ON DELETE RESTRICT,
    total       NUMERIC(10,2) NOT NULL CHECK (total >= 0),
    status      TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Invoice Items
CREATE TABLE IF NOT EXISTS public.invoice_items (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id  UUID NOT NULL REFERENCES public.invoices(id) ON DELETE CASCADE,
    product_id  UUID NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
    quantity    INTEGER NOT NULL CHECK (quantity > 0),
    unit_price  NUMERIC(10,2) NOT NULL,
    subtotal    NUMERIC(10,2) NOT NULL CHECK (subtotal >= 0)
);

-- -----------------------------------------
-- 2. INDEXES
-- -----------------------------------------

CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON public.profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON public.clients(user_id);
CREATE INDEX IF NOT EXISTS idx_products_user_id ON public.products(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user_id_created_at ON public.invoices(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_invoices_client_id ON public.invoices(client_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_product_id ON public.invoice_items(product_id);

-- -----------------------------------------
-- 3. AUTO-CREATE PROFILE ON SIGNUP
-- -----------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (user_id, email, role)
    VALUES (NEW.id, NEW.email, 'user');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------
-- 4. RLS POLICIES
-- -----------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoice_items ENABLE ROW LEVEL SECURITY;

-- Profiles: users read own, admins read all
CREATE POLICY "Users can read own profile"
    ON public.profiles FOR SELECT
    USING (auth.uid() = user_id);

-- Clients: users CRUD own
CREATE POLICY "Users can create own clients"
    ON public.clients FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own clients"
    ON public.clients FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
    ON public.clients FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
    ON public.clients FOR DELETE
    USING (auth.uid() = user_id);

-- Products: all authenticated can read, only admin can create/update/delete
CREATE POLICY "Anyone can read products"
    ON public.products FOR SELECT
    USING (true);

CREATE POLICY "Admins can create products"
    ON public.products FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.profiles
        WHERE user_id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Admins can update products"
    ON public.products FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM public.profiles
        WHERE user_id = auth.uid() AND role = 'admin'
    ));

CREATE POLICY "Admins can delete products"
    ON public.products FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM public.profiles
        WHERE user_id = auth.uid() AND role = 'admin'
    ));

-- Invoices: users CRUD own
CREATE POLICY "Users can create own invoices"
    ON public.invoices FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own invoices"
    ON public.invoices FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own invoices"
    ON public.invoices FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own invoices"
    ON public.invoices FOR DELETE
    USING (auth.uid() = user_id);

-- Invoice items: users read items of own invoices
CREATE POLICY "Users can create own invoice items"
    ON public.invoice_items FOR INSERT
    WITH CHECK (EXISTS (
        SELECT 1 FROM public.invoices
        WHERE id = invoice_id AND user_id = auth.uid()
    ));

CREATE POLICY "Users can read own invoice items"
    ON public.invoice_items FOR SELECT
    USING (EXISTS (
        SELECT 1 FROM public.invoices
        WHERE id = invoice_id AND user_id = auth.uid()
    ));

CREATE POLICY "Users can update own invoice items"
    ON public.invoice_items FOR UPDATE
    USING (EXISTS (
        SELECT 1 FROM public.invoices
        WHERE id = invoice_id AND user_id = auth.uid()
    ));

CREATE POLICY "Users can delete own invoice items"
    ON public.invoice_items FOR DELETE
    USING (EXISTS (
        SELECT 1 FROM public.invoices
        WHERE id = invoice_id AND user_id = auth.uid()
    ));

-- -----------------------------------------
-- 5. STORED PROCEDURES FOR DASHBOARD
-- -----------------------------------------

-- Top selling products
CREATE OR REPLACE FUNCTION public.get_top_products(p_user_id UUID)
RETURNS TABLE (
    product_id   UUID,
    product_name TEXT,
    total_sold   BIGINT,
    revenue      NUMERIC
) AS $$
BEGIN
    RETURN QUERY
    SELECT
        p.id AS product_id,
        p.name AS product_name,
        SUM(ii.quantity)::BIGINT AS total_sold,
        SUM(ii.subtotal) AS revenue
    FROM public.invoice_items ii
    JOIN public.products p ON p.id = ii.product_id
    JOIN public.invoices i ON i.id = ii.invoice_id
    WHERE i.user_id = p_user_id
    GROUP BY p.id, p.name
    ORDER BY revenue DESC
    LIMIT 10;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Revenue over time
CREATE OR REPLACE FUNCTION public.get_revenue_over_time(p_user_id UUID, p_period TEXT DEFAULT 'month')
RETURNS TABLE (
    date   TEXT,
    amount NUMERIC
) AS $$
BEGIN
    IF p_period = 'week' THEN
        RETURN QUERY
        SELECT
            TO_CHAR(i.created_at, 'IYYY-IW') AS date,
            SUM(i.total) AS amount
        FROM public.invoices i
        WHERE i.user_id = p_user_id
        GROUP BY TO_CHAR(i.created_at, 'IYYY-IW')
        ORDER BY date;
    ELSIF p_period = 'year' THEN
        RETURN QUERY
        SELECT
            TO_CHAR(i.created_at, 'YYYY') AS date,
            SUM(i.total) AS amount
        FROM public.invoices i
        WHERE i.user_id = p_user_id
        GROUP BY TO_CHAR(i.created_at, 'YYYY')
        ORDER BY date;
    ELSE
        RETURN QUERY
        SELECT
            TO_CHAR(i.created_at, 'YYYY-MM') AS date,
            SUM(i.total) AS amount
        FROM public.invoices i
        WHERE i.user_id = p_user_id
        GROUP BY TO_CHAR(i.created_at, 'YYYY-MM')
        ORDER BY date;
    END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
