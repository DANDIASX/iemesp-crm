import React, { useEffect, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { BotResponderResposta, Conversa, ConversaModo, FerramentaChamada, Lead, Mensagem } from '../types'

type Turno = {
  ferramentas: FerramentaChamada[]
  avisos: string[]
}

export default function BotTestePage() {
  const [leads, setLeads] = useState<Lead[]>([])
  const [leadId, setLeadId] = useState('')
  const [conversa, setConversa] = useState<Conversa | null>(null)
  const [mensagens, setMensagens] = useState<Mensagem[]>([])
  const [turnos, setTurnos] = useState<Record<string, Turno>>({})
  const [texto, setTexto] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const fimDaLista = useRef<HTMLDivElement>(null)

  useEffect(() => {
    supabase.from('leads').select('*').order('created_at', { ascending: false }).limit(100).then(({ data }) => {
      setLeads((data as Lead[]) ?? [])
    })
  }, [])

  useEffect(() => {
    fimDaLista.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensagens])

  const novaConversa = async () => {
    setErro('')
    const { data, error } = await supabase
      .from('conversas')
      .insert({ canal: 'teste', estado: 'bot', modo: 'automatico', lead_id: leadId || null })
      .select('*')
      .single()

    if (error || !data) {
      setErro(`Erro ao criar conversa de teste: ${error?.message}`)
      return
    }
    setConversa(data as Conversa)
    setMensagens([])
    setTurnos({})
  }

  const mudarModo = async (modo: ConversaModo) => {
    if (!conversa) return
    await supabase.from('conversas').update({ modo }).eq('id', conversa.id)
    setConversa({ ...conversa, modo })
  }

  const recarregarMensagens = async (conversaId: string) => {
    const { data } = await supabase.from('mensagens').select('*').eq('conversa_id', conversaId).order('criado_em')
    setMensagens((data as Mensagem[]) ?? [])
  }

  const enviar = async () => {
    if (!conversa || !texto.trim()) return
    setEnviando(true)
    setErro('')

    const textoEnviado = texto.trim()
    setTexto('')

    await supabase.from('mensagens').insert({
      conversa_id: conversa.id,
      direcao: 'entrada',
      autor: 'lead',
      texto: textoEnviado,
    })

    const { data, error } = await supabase.functions.invoke<BotResponderResposta>('bot-responder', {
      body: { conversa_id: conversa.id },
    })

    if (error) {
      setErro(`Erro ao chamar o bot: ${error.message}`)
    } else if (data && !data.ok) {
      setErro('O bot não respondeu (ver detalhes no console).')
    }

    await recarregarMensagens(conversa.id)

    if (data?.ferramentas?.length || data?.avisos?.length) {
      setTurnos(prev => ({
        ...prev,
        [`t-${Date.now()}`]: { ferramentas: data.ferramentas ?? [], avisos: data.avisos ?? [] },
      }))
    }

    const { data: conversaAtualizada } = await supabase.from('conversas').select('*').eq('id', conversa.id).single()
    if (conversaAtualizada) setConversa(conversaAtualizada as Conversa)

    setEnviando(false)
  }

  const turnosOrdenados = Object.entries(turnos)

  return (
    <div>
      <h1 className="text-3xl font-poppins font-bold text-iemesp-900">Testar bot</h1>
      <p className="mt-2 text-slate-600">
        Simule uma conversa com o bot sem conectar o WhatsApp e sem avisar nada de verdade no Telegram.
      </p>

      {erro && <p className="mt-4 text-sm text-red-600">{erro}</p>}

      {!conversa ? (
        <div className="mt-6 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-5 shadow">
          <div>
            <label className="block text-xs font-medium text-slate-500">Simular como (opcional)</label>
            <select
              value={leadId}
              onChange={e => setLeadId(e.target.value)}
              className="mt-1 w-64 rounded border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="">Lead genérico (sem dados do formulário)</option>
              {leads.map(l => (
                <option key={l.id} value={l.id}>{l.nome} — {l.telefone}</option>
              ))}
            </select>
          </div>
          <button
            onClick={novaConversa}
            className="rounded-full bg-iemesp-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-iemesp-700"
          >
            Iniciar conversa de teste
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-col rounded-2xl bg-white shadow">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 p-4">
              <div className="text-sm">
                <span className="font-semibold text-iemesp-900">Estado: </span>
                <span>{conversa.estado}</span>
                {conversa.etapa && <span className="ml-3 text-slate-500">Etapa: {conversa.etapa}</span>}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={conversa.modo}
                  onChange={e => mudarModo(e.target.value as ConversaModo)}
                  className="rounded border border-slate-300 px-2 py-1 text-xs"
                >
                  <option value="automatico">Modo automático</option>
                  <option value="aprovacao">Modo aprovação</option>
                </select>
                <button onClick={novaConversa} className="text-xs font-semibold text-iemesp-700 underline">
                  Reiniciar
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4" style={{ maxHeight: '55vh' }}>
              {mensagens.length === 0 && <p className="text-sm text-slate-400">Mande uma mensagem como se fosse o lead.</p>}
              {mensagens.map(m => (
                <div key={m.id} className={`flex ${m.direcao === 'entrada' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                      m.direcao === 'entrada'
                        ? 'bg-iemesp-900 text-white'
                        : m.autor === 'danilo'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {m.autor !== 'lead' && <p className="mb-0.5 text-[10px] font-semibold uppercase opacity-60">{m.autor}</p>}
                    {m.texto}
                  </div>
                </div>
              ))}
              <div ref={fimDaLista} />
            </div>

            <div className="flex gap-2 border-t border-slate-100 p-4">
              <input
                value={texto}
                onChange={e => setTexto(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') enviar() }}
                placeholder="Digite como se fosse o lead..."
                disabled={enviando}
                className="flex-1 rounded-full border border-slate-300 px-4 py-2 text-sm"
              />
              <button
                onClick={enviar}
                disabled={enviando || !texto.trim()}
                className="rounded-full bg-iemesp-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {enviando ? 'Enviando...' : 'Enviar'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow">
            <h2 className="font-poppins font-semibold text-iemesp-900">Por trás da cena</h2>
            <p className="mt-1 text-xs text-slate-500">Ferramentas chamadas pelo bot e avisos que iriam para o Telegram (aqui, só aparecem — nada é enviado de verdade).</p>

            <div className="mt-3 space-y-3 overflow-y-auto" style={{ maxHeight: '50vh' }}>
              {turnosOrdenados.length === 0 && <p className="text-xs text-slate-400">Nada ainda.</p>}
              {turnosOrdenados.map(([key, turno]) => (
                <div key={key} className="space-y-2 rounded-xl border border-slate-100 p-2">
                  {turno.ferramentas.map((f, i) => (
                    <div key={i} className="rounded-lg bg-slate-50 p-2 text-xs">
                      <p className="font-semibold text-iemesp-900">🔧 {f.nome}</p>
                      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[11px] text-slate-500">{JSON.stringify(f.input)}</pre>
                      <pre className="mt-1 overflow-x-auto whitespace-pre-wrap text-[11px] text-slate-600">→ {JSON.stringify(f.resultado)}</pre>
                    </div>
                  ))}
                  {turno.avisos.map((a, i) => (
                    <div key={i} className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900 whitespace-pre-wrap">
                      📨 {a}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
