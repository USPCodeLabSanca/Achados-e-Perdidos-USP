-- Adiciona coluna campus na tabela item e preenche itens existentes com o campus do autor
ALTER TABLE public.item
    ADD COLUMN IF NOT EXISTS campus public.campus_enum;

UPDATE public.item i
SET campus = u.campus
FROM public.usuario u
WHERE i.usuario_id = u.id
  AND i.campus IS NULL;
