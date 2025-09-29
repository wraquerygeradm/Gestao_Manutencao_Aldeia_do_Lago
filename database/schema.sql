-- Criação das tabelas para o sistema de gestão do condomínio Aldeia do Lago

-- Tabela de proprietários
CREATE TABLE owners (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('imobiliaria', 'individual')) NOT NULL,
    contact TEXT,
    authorization_required BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de blocos
CREATE TABLE blocks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    floors INTEGER DEFAULT 4,
    units_per_floor INTEGER DEFAULT 6,
    elevator_info TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de unidades (apartamentos e bangalôs)
CREATE TABLE units (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    block_id UUID REFERENCES blocks(id) ON DELETE CASCADE,
    number TEXT NOT NULL,
    floor INTEGER,
    unit_type TEXT CHECK (unit_type IN ('apto', 'bangalo')) NOT NULL,
    bedrooms INTEGER,
    suite BOOLEAN DEFAULT false,
    owner_id UUID REFERENCES owners(id) ON DELETE SET NULL,
    managed_by_admin BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de áreas comuns
CREATE TABLE areas_common (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('piscina', 'churrasqueira', 'deck', 'corredor', 'quiosque', 'iluminacao', 'elevador', 'ofuro')) NOT NULL,
    photo_url TEXT,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de equipamentos
CREATE TABLE equipment (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    area_id UUID REFERENCES areas_common(id) ON DELETE CASCADE,
    unit_id UUID REFERENCES units(id) ON DELETE CASCADE,
    category TEXT NOT NULL,
    model TEXT,
    serial TEXT,
    install_date DATE,
    last_maintenance DATE,
    status TEXT CHECK (status IN ('ativo', 'inativo', 'em_manutencao')) DEFAULT 'ativo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT equipment_location_check CHECK (
        (area_id IS NOT NULL AND unit_id IS NULL) OR 
        (area_id IS NULL AND unit_id IS NOT NULL)
    )
);

-- Tabela de usuários (para autenticação)
CREATE TABLE users (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT CHECK (role IN ('admin', 'supervisor', 'tecnico', 'proprietario')) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de ordens de serviço
CREATE TABLE work_orders (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT CHECK (type IN ('eletrico', 'hidraulico', 'limpeza', 'piscina', 'ar_condicionado', 'elevador', 'churrasqueira', 'iluminacao', 'ofuro', 'outros')) NOT NULL,
    priority TEXT CHECK (priority IN ('baixa', 'media', 'alta')) DEFAULT 'media',
    status TEXT CHECK (status IN ('aguardando_autorizacao', 'aberta', 'em_andamento', 'aguardando_peca', 'concluida', 'cancelada')) DEFAULT 'aberta',
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES users(id) ON DELETE SET NULL,
    unit_id UUID REFERENCES units(id) ON DELETE CASCADE,
    area_id UUID REFERENCES areas_common(id) ON DELETE CASCADE,
    owner_approved BOOLEAN DEFAULT false,
    approved_at TIMESTAMP WITH TIME ZONE,
    estimated_cost DECIMAL(10,2),
    actual_cost DECIMAL(10,2),
    materials_used TEXT,
    hours_worked DECIMAL(5,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    CONSTRAINT work_order_location_check CHECK (
        (unit_id IS NOT NULL AND area_id IS NULL) OR 
        (unit_id IS NULL AND area_id IS NOT NULL)
    )
);

-- Tabela de anexos
CREATE TABLE attachments (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    work_order_id UUID REFERENCES work_orders(id) ON DELETE CASCADE,
    file_url TEXT NOT NULL,
    file_name TEXT,
    file_type TEXT,
    uploaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserção de dados iniciais

-- Inserir blocos A-H
INSERT INTO blocks (name, floors, units_per_floor, elevator_info) VALUES
('A', 4, 6, '1 elevador principal'),
('B', 4, 6, '1 elevador principal'),
('C', 4, 6, '1 elevador principal'),
('D', 4, 6, '1 elevador principal'),
('E', 4, 6, '1 elevador principal'),
('F', 4, 6, '1 elevador principal'),
('G', 4, 6, '1 elevador principal'),
('H', 4, 6, '1 elevador principal');

-- Inserir proprietário padrão (imobiliária)
INSERT INTO owners (name, type, contact, authorization_required) VALUES
('Imobiliária Aldeia do Lago', 'imobiliaria', 'contato@aldeiadolago.com.br', false);

-- Inserir áreas comuns
INSERT INTO areas_common (name, type, description) VALUES
('Piscina Adulto 1', 'piscina', 'Piscina principal para adultos'),
('Piscina Adulto 2', 'piscina', 'Segunda piscina para adultos'),
('Piscina Adulto 3', 'piscina', 'Terceira piscina para adultos'),
('Piscina Infantil 1', 'piscina', 'Piscina infantil com brinquedos'),
('Piscina Infantil 2', 'piscina', 'Segunda piscina infantil'),
('Piscina Infantil 3', 'piscina', 'Terceira piscina infantil'),
('Piscina Infantil 4', 'piscina', 'Quarta piscina infantil'),
('Ofurô Grande 1', 'ofuro', 'Ofurô para 10-12 pessoas'),
('Ofurô Grande 2', 'ofuro', 'Segundo ofurô para 10-12 pessoas'),
('Ofurô Grande 3', 'ofuro', 'Terceiro ofurô para 10-12 pessoas'),
('Deck Mirante', 'deck', 'Deck com vista para o lago'),
('Quiosque Lanchonete', 'quiosque', 'Área de alimentação'),
('Churrasqueira 1', 'churrasqueira', 'Churrasqueira para locação'),
('Churrasqueira 2', 'churrasqueira', 'Churrasqueira para locação'),
('Churrasqueira 3', 'churrasqueira', 'Churrasqueira para locação'),
('Churrasqueira 4', 'churrasqueira', 'Churrasqueira para locação'),
('Churrasqueira 5', 'churrasqueira', 'Churrasqueira para locação');

-- Função para gerar unidades automaticamente
DO $$
DECLARE
    block_record RECORD;
    floor_num INTEGER;
    unit_num INTEGER;
    unit_number TEXT;
    bedrooms_count INTEGER;
    has_suite BOOLEAN;
    imobiliaria_id UUID;
BEGIN
    -- Buscar ID da imobiliária
    SELECT id INTO imobiliaria_id FROM owners WHERE type = 'imobiliaria' LIMIT 1;
    
    -- Para cada bloco
    FOR block_record IN SELECT id, name FROM blocks LOOP
        -- Para cada andar (0=térreo, 1=1º andar, etc.)
        FOR floor_num IN 0..3 LOOP
            -- Para cada unidade no andar
            FOR unit_num IN 1..6 LOOP
                -- Gerar número da unidade
                unit_number := (floor_num + 1)::TEXT || LPAD(unit_num::TEXT, 2, '0');
                
                -- Definir características baseado no final da unidade
                IF unit_num IN (1, 6) THEN
                    bedrooms_count := 2;
                    has_suite := true;
                ELSE
                    bedrooms_count := 1;
                    has_suite := false;
                END IF;
                
                -- Inserir unidade
                INSERT INTO units (block_id, number, floor, unit_type, bedrooms, suite, owner_id, managed_by_admin)
                VALUES (block_record.id, unit_number, floor_num, 'apto', bedrooms_count, has_suite, imobiliaria_id, true);
            END LOOP;
        END LOOP;
    END LOOP;
    
    -- Inserir bangalôs
    FOR unit_num IN 1..18 LOOP
        INSERT INTO units (block_id, number, floor, unit_type, bedrooms, suite, owner_id, managed_by_admin)
        VALUES (NULL, 'Bangalô ' || unit_num::TEXT, 0, 'bangalo', 2, true, imobiliaria_id, true);
    END LOOP;
END $$;

-- Inserir usuário administrador padrão
INSERT INTO users (name, email, role) VALUES
('Administrador', 'admin@aldeiadolago.com.br', 'admin');

-- Criar políticas RLS (Row Level Security)
ALTER TABLE owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;
ALTER TABLE areas_common ENABLE ROW LEVEL SECURITY;
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;

-- Políticas para permitir acesso completo aos usuários autenticados
CREATE POLICY "Enable all operations for authenticated users" ON owners FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON blocks FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON units FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON areas_common FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON equipment FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON users FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON work_orders FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Enable all operations for authenticated users" ON attachments FOR ALL USING (auth.role() = 'authenticated');

-- Criar índices para melhor performance
CREATE INDEX idx_units_block_id ON units(block_id);
CREATE INDEX idx_units_owner_id ON units(owner_id);
CREATE INDEX idx_work_orders_unit_id ON work_orders(unit_id);
CREATE INDEX idx_work_orders_area_id ON work_orders(area_id);
CREATE INDEX idx_work_orders_status ON work_orders(status);
CREATE INDEX idx_work_orders_created_at ON work_orders(created_at);
CREATE INDEX idx_attachments_work_order_id ON attachments(work_order_id);

-- Criar função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Criar triggers para atualizar updated_at
CREATE TRIGGER update_owners_updated_at BEFORE UPDATE ON owners FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_blocks_updated_at BEFORE UPDATE ON blocks FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_units_updated_at BEFORE UPDATE ON units FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_areas_common_updated_at BEFORE UPDATE ON areas_common FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_work_orders_updated_at BEFORE UPDATE ON work_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
