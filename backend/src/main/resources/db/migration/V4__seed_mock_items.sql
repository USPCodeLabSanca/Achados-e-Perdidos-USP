-- Seed com os integrantes do grupo e itens achados/perdidos para avaliação do MVP

INSERT INTO public.usuario (nome, email_usp, telefone, campus, status_da_conta, foto, data_cadastro)
VALUES
    (
        'Gustavo Fantato',
        'gustavo.fantato@usp.br',
        '(16) 99142-3810',
        'sao_carlos'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%232563EB"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">GF</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '12 days'
    ),
    (
        'Petrus Pinheiro',
        'petrus.pinheiro@usp.br',
        '(16) 99284-7719',
        'sao_carlos'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23059669"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">PP</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '11 days'
    ),
    (
        'Murilo Yuki',
        'murilo.yuki@usp.br',
        '(16) 99315-4420',
        'sao_carlos'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23F59E0B"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">MY</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '10 days'
    ),
    (
        'Pablo',
        'pablo@usp.br',
        '(16) 98731-5042',
        'sao_carlos'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%237C3AED"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">PB</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '9 days'
    ),
    (
        'Arthur Martins',
        'arthur.martins@usp.br',
        '(11) 99418-6205',
        'sp_butanta'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23DC2626"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">AM</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '8 days'
    ),
    (
        'Elisa Chen',
        'elisa.chen@usp.br',
        '(16) 98155-9034',
        'sao_carlos'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%23DB2777"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">EC</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '7 days'
    ),
    (
        'Michel Filho',
        'michel.filho@usp.br',
        '(11) 98842-1190',
        'sp_butanta'::public.campus_enum,
        'ativa'::public.status_conta_enum,
        'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="%230D9488"/><text x="50" y="58" font-family="sans-serif" font-size="36" font-weight="bold" fill="white" text-anchor="middle">MF</text></svg>',
        CURRENT_TIMESTAMP - INTERVAL '6 days'
    )
ON CONFLICT (email_usp) DO NOTHING;

-- 14 itens mockados (2 por integrante: 7 encontrados + 7 perdidos)
WITH seed_items (nome, foto, local, status, descricao, tipo, data_registro, data_ocorrencia, email_autor) AS (
    VALUES
        (
            'Garrafa Térmica Azul Marinho 750ml',
            'https://picsum.photos/seed/garrafa-termica/600/400',
            'ICMC - Bloco 3 (Sala 3-009)',
            'encontrado'::public.status_item_enum,
            'Garrafa térmica de inox azul marinho com adesivo do CodeLab na lateral. Encontrada embaixo da carteira após a aula de Cálculo.',
            'Garrafas e Copos',
            CURRENT_TIMESTAMP - INTERVAL '2 hours',
            CURRENT_DATE,
            'murilo.yuki@usp.br'
        ),
        (
            'Cartão USP (e-Card) - Engenharia',
            'https://picsum.photos/seed/cartao-usp/600/400',
            'Bandejão Central - São Carlos',
            'encontrado'::public.status_item_enum,
            'Cartão USP encontrado próximo às catracas do Restaurante Universitário no horário do almoço.',
            'Documentos',
            CURRENT_TIMESTAMP - INTERVAL '4 hours',
            CURRENT_DATE,
            'gustavo.fantato@usp.br'
        ),
        (
            'Fone Bluetooth JBL Preto com Case',
            'https://picsum.photos/seed/fone-bluetooth/600/400',
            'Biblioteca do ICMC - São Carlos',
            'perdido'::public.status_item_enum,
            'Perdi o estojo preto com os dois fones intra-auriculares JBL nas mesas de estudo do 2º andar.',
            'Eletrônicos',
            CURRENT_TIMESTAMP - INTERVAL '6 hours',
            CURRENT_DATE,
            'elisa.chen@usp.br'
        ),
        (
            'Molho de Chaves com Chaveiro de Capivara',
            'https://picsum.photos/seed/molho-chaves/600/400',
            'EESC - Bloco E1',
            'encontrado'::public.status_item_enum,
            'Molho com 3 chaves tetra e um chaveiro de pelúcia de capivara. Está guardado comigo, posso entregar no bloco.',
            'Chaves',
            CURRENT_TIMESTAMP - INTERVAL '9 hours',
            CURRENT_DATE - 1,
            'petrus.pinheiro@usp.br'
        ),
        (
            'Calculadora Científica Casio fx-82MS',
            'https://picsum.photos/seed/calculadora-casio/600/400',
            'Poli - Biênio (Anfiteatro Azul)',
            'perdido'::public.status_item_enum,
            'Esqueci minha calculadora Casio cinza com tampa deslizante após a prova de Física I.',
            'Material Acadêmico',
            CURRENT_TIMESTAMP - INTERVAL '14 hours',
            CURRENT_DATE - 1,
            'arthur.martins@usp.br'
        ),
        (
            'Mochila Preta Dell com Cadernos',
            'https://picsum.photos/seed/mochila-dell/600/400',
            'Ponto de Ônibus Circular - Praça do Relógio',
            'perdido'::public.status_item_enum,
            'Mochila preta da Dell esquecida no banco do ponto do Circular por volta das 18h30. Contém dois cadernos e um estojo cinza.',
            'Mochilas e Bolsas',
            CURRENT_TIMESTAMP - INTERVAL '1 day',
            CURRENT_DATE - 1,
            'michel.filho@usp.br'
        ),
        (
            'Guarda-chuva Dobrável Vinho',
            'https://picsum.photos/seed/guarda-chuva/600/400',
            'ICMC - Hall do Auditório Fernão Stella',
            'encontrado'::public.status_item_enum,
            'Guarda-chuva compacto cor vinho deixado no suporte da entrada durante a semana da computação.',
            'Acessórios',
            CURRENT_TIMESTAMP - INTERVAL '1 day 5 hours',
            CURRENT_DATE - 2,
            'pablo@usp.br'
        ),
        (
            'Óculos de Grau Armação Tartaruga',
            'https://picsum.photos/seed/oculos-grau/600/400',
            'ICMC - Bloco 4 (Sala 4-003)',
            'encontrado'::public.status_item_enum,
            'Óculos de grau com armação marrom tartaruga encontrados sobre a mesa do professor no fim da tarde.',
            'Acessórios',
            CURRENT_TIMESTAMP - INTERVAL '2 days',
            CURRENT_DATE - 2,
            'elisa.chen@usp.br'
        ),
        (
            'Carregador USB-C 65W Branco',
            'https://picsum.photos/seed/carregador-usbc/600/400',
            'ICMC - Laboratório 6-304',
            'perdido'::public.status_item_enum,
            'Deixei meu carregador branco tipo C ligado na tomada da bancada do fundo do lab 6-304.',
            'Eletrônicos',
            CURRENT_TIMESTAMP - INTERVAL '2 days 8 hours',
            CURRENT_DATE - 2,
            'murilo.yuki@usp.br'
        ),
        (
            'Moletom Cinza Chumbo Tamanho M',
            'https://picsum.photos/seed/moletom-cinza/600/400',
            'CEFER - Quadra Poliesportiva',
            'perdido'::public.status_item_enum,
            'Blusa de moletom cinza sem estampa esquecida na arquibancada após o treino de vôlei.',
            'Vestuário',
            CURRENT_TIMESTAMP - INTERVAL '3 days',
            CURRENT_DATE - 3,
            'gustavo.fantato@usp.br'
        ),
        (
            'Livro Cálculo Vol. 1 - James Stewart',
            'https://picsum.photos/seed/livro-calculo/600/400',
            'EESC - Biblioteca Central',
            'perdido'::public.status_item_enum,
            'Perdi meu exemplar do Stewart Vol. 1 com marcações a lápis e post-its amarelos nos capítulos de derivadas.',
            'Material Acadêmico',
            CURRENT_TIMESTAMP - INTERVAL '3 days 6 hours',
            CURRENT_DATE - 3,
            'petrus.pinheiro@usp.br'
        ),
        (
            'Carteira de Couro Marrom',
            'https://picsum.photos/seed/carteira-couro/600/400',
            'IME - Bloco B (Butantã)',
            'encontrado'::public.status_item_enum,
            'Carteira marrom encontrada perto dos bancos do corredor. Contém bilhete de ônibus e cartões bancários (sem dinheiro).',
            'Documentos',
            CURRENT_TIMESTAMP - INTERVAL '4 days',
            CURRENT_DATE - 4,
            'arthur.martins@usp.br'
        ),
        (
            'Caderno Inteligente Capa Preta A4',
            'https://picsum.photos/seed/caderno-preto/600/400',
            'IFSC - Auditório Sérgio Mascarenhas',
            'perdido'::public.status_item_enum,
            'Caderno de discos preto com anotações de Algoritmos e Estruturas de Dados esquecido após o seminário.',
            'Material Acadêmico',
            CURRENT_TIMESTAMP - INTERVAL '4 days 12 hours',
            CURRENT_DATE - 4,
            'pablo@usp.br'
        ),
        (
            'Pendrive SanDisk 64GB Preto e Vermelho',
            'https://picsum.photos/seed/pendrive-sandisk/600/400',
            'FEA - Sala de Informática (Butantã)',
            'encontrado'::public.status_item_enum,
            'Pendrive SanDisk Cruzer Blade espetado em um dos computadores da fileira central. Guardei comigo para devolver ao dono.',
            'Eletrônicos',
            CURRENT_TIMESTAMP - INTERVAL '5 days',
            CURRENT_DATE - 5,
            'michel.filho@usp.br'
        )
)
INSERT INTO public.item (nome, foto, local, status, descricao, tipo, data_registro, data_ocorrencia, usuario_id)
SELECT
    s.nome,
    s.foto,
    s.local,
    s.status,
    s.descricao,
    s.tipo,
    s.data_registro,
    s.data_ocorrencia,
    u.id
FROM seed_items s
JOIN public.usuario u ON u.email_usp = s.email_autor
WHERE NOT EXISTS (
    SELECT 1
    FROM public.item existing
    WHERE existing.nome = s.nome
      AND existing.usuario_id = u.id
);