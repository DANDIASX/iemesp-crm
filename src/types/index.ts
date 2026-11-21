export type PipelineStage = 'novo' | 'contatado' | 'negociando' | 'aguardando_pagamento' | 'matriculado' | 'perdido'
export type ProdutoInteresse = 'curso_pratico' | 'plataforma' | 'ambos'

export type GastoMidia = {
  id: string
  data: string
  canal: string
  campanha: string | null
  valor_centavos: number
  created_at: string
}

export type Lead = {
  id: string
  created_at: string
  tipo: string | null
  nome: string
  email: string | null
  telefone: string
  crm: string | null
  formacao: string | null
  especializacao: string | null
  trabalho: string | null
  residencia: string | null
  curso_interesse: string | null
  produto_interesse: ProdutoInteresse | null
  instituicao: string | null
  cargo: string | null
  origem: string | null
  consentimento_lgpd: boolean | null
  pipeline_stage: PipelineStage
  stage_updated_at: string
  utm_source: string | null
  utm_medium: string | null
  utm_campaign: string | null
  valor_curso: number | null
  pago: boolean
  forma_pagamento: string | null
  data_pagamento: string | null
  como_conheceu: string | null
  disponibilidade: string | null
  objetivo: string | null
  instagram: string | null
  tiktok: string | null
}

export type StudentStatus = 'ativo' | 'concluido' | 'trancado' | 'desistente'

export type Student = {
  id: string
  lead_id: string | null
  nome: string
  email: string | null
  telefone: string | null
  status: StudentStatus
  created_at: string
}

export type CourseModule = {
  id: string
  titulo: string
  ordem: number
}

export type CourseLesson = {
  id: string
  module_id: string
  titulo: string
  ordem: number
}

export type StudentProgress = {
  id: string
  student_id: string
  lesson_id: string
  completed_at: string
}

export type Curso = {
  id: string
  slug: string
  titulo: string
  preco_centavos: number
  preco_pix_centavos: number | null
  max_parcelas: number
  modalidade: 'presencial' | 'online'
  ativo: boolean
  created_at: string
}

export type CupomTipo = 'percentual' | 'valor_fixo'

export type Cupom = {
  id: string
  codigo: string
  tipo: CupomTipo
  valor: number
  curso_id: string | null
  parceiro: string | null
  valido_de: string | null
  valido_ate: string | null
  limite_usos: number | null
  usos: number
  ativo: boolean
  created_at: string
}

export type PedidoStatus = 'pendente' | 'aprovado' | 'recusado' | 'cancelado' | 'reembolsado' | 'excedente'
export type PerfilPedido = 'medico' | 'interno' | 'estudante'

export type Pedido = {
  id: string
  curso_id: string
  turma_id: string | null
  cupom_id: string | null
  lead_id: string | null
  nome: string
  email: string
  telefone: string
  preco_original_centavos: number
  desconto_centavos: number
  valor_final_centavos: number
  status: PedidoStatus
  mp_preference_id: string | null
  mp_payment_id: string | null
  utms: Record<string, unknown> | null
  consentimento_lgpd: boolean
  perfil: PerfilPedido | null
  crm_numero: string | null
  crm_uf: string | null
  crm_conferido: boolean
  faculdade: string | null
  ano_curso: string | null
  parcelas: number | null
  created_at: string
  pago_em: string | null
}

// Forma como `cursos`/`cupons` chegam embutidos num select com join
// (ex.: supabase.from('pedidos').select('*, cursos(titulo), cupons(codigo)')).
export type PedidoComRelacoes = Pedido & {
  cursos: { titulo: string } | null
  cupons: { codigo: string } | null
}

export type ConversaEstado = 'bot' | 'pausado' | 'humano'
export type ConversaModo = 'automatico' | 'aprovacao'
export type ConversaCanal = 'whatsapp' | 'instagram' | 'teste'

export type Conversa = {
  id: string
  lead_id: string | null
  canal: ConversaCanal
  contato_externo_id: string | null
  estado: ConversaEstado
  modo: ConversaModo
  etapa: string | null
  ultima_msg_lead_em: string | null
  retomadas_enviadas: number
  optout: boolean
  pausado_ate: string | null
  created_at: string
}

export type MensagemAutor = 'lead' | 'bot' | 'danilo'
export type MensagemDirecao = 'entrada' | 'saida'

export type Mensagem = {
  id: string
  conversa_id: string
  direcao: MensagemDirecao
  autor: MensagemAutor
  texto: string | null
  midia_url: string | null
  canal_msg_id: string | null
  criado_em: string
  tokens_entrada: number | null
  tokens_saida: number | null
}

export type BotConfig = {
  id: string
  versao: number
  prompt_sistema: string
  base_conhecimento: string
  modelo: string
  modo_padrao: ConversaModo
  horas_pausa_quando_humano: number
  ativo: boolean
  created_at: string
}

export type FerramentaChamada = {
  nome: string
  input: Record<string, unknown>
  resultado: unknown
}

export type BotResponderResposta = {
  ok: boolean
  mensagens?: string[]
  modo?: string
  rascunho?: string
  pulado?: string
  ferramentas?: FerramentaChamada[]
  avisos?: string[]
}

export type TurmaStatus = 'aberta' | 'esgotada' | 'encerrada'

export type Turma = {
  id: string
  curso_id: string
  slug: string
  nome: string
  data_turma: string
  horario: string | null
  local: string | null
  vagas_total: number
  status: TurmaStatus
  created_at: string
}
