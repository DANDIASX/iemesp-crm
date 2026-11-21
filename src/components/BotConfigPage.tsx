import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { BotConfig, ConversaModo } from '../types'

export default function BotConfigPage() {
  const [versoes, setVersoes] = useState<BotConfig[]>([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')
  const [salvando, setSalvando] = useState(false)

  const [promptSistema, setPromptSistema] = useState('')
  const [baseConhecimento, setBaseConhecimento] = useState('')
  const [modelo, setModelo] = useState('claude-sonnet-5-5')
  const [modoPadrao, setModoPadrao] = useState<ConversaModo>('automatico')
  const [horasPausa, setHorasPausa] = useState(12)
  const [versaoCarregada, setVersaoCarregada] = useState<number | null>(null)

  const carregar = async () => {
    setLoading(true)
    const { data, error } = await supabase.from('bot_config').select('*').order('versao', { ascending: false })
    if (error) setMessage(`Erro ao carregar: ${error.message}`)
    const lista = (data as BotConfig[]) ?? []
    setVersoes(lista)

    const ativa = lista.find(v => v.ativo) ?? lista[0]
    if (ativa) carregarNoEditor(ativa)
    setLoading(false)
  }

  useEffect(() => { carregar() }, [])

  const carregarNoEditor = (v: BotConfig) => {
    setPromptSistema(v.prompt_sistema)
    setBaseConhecimento(v.base_conhecimento)
    setModelo(v.modelo)
    setModoPadrao(v.modo_padrao)
    setHorasPausa(v.horas_pausa_quando_humano)
    setVersaoCarregada(v.versao)
  }

  const salvarNovaVersao = async () => {
    if (!promptSistema.includes('{{BASE_DE_CONHECIMENTO}}')) {
      setMessage('O prompt de sistema precisa conter {{BASE_DE_CONHECIMENTO}} em algum lugar.')
      return
    }
    setSalvando(true)
    setMessage('')

    const proximaVersao = (versoes[0]?.versao ?? 0) + 1

    const { error: errorDesativar } = await supabase.from('bot_config').update({ ativo: false }).eq('ativo', true)
    if (errorDesativar) {
      setMessage(`Erro ao desativar versão anterior: ${errorDesativar.message}`)
      setSalvando(false)
      return
    }

    const { error } = await supabase.from('bot_config').insert({
      versao: proximaVersao,
      prompt_sistema: promptSistema,
      base_conhecimento: baseConhecimento,
      modelo,
      modo_padrao: modoPadrao,
      horas_pausa_quando_humano: horasPausa,
      ativo: true,
    })

    if (error) {
      setMessage(`Erro ao salvar: ${error.message}`)
    } else {
      setMessage(`Versão ${proximaVersao} salva e ativada.`)
    }
    await carregar()
    setSalvando(false)
  }

  return (
    <div>
      <h1 className="text-3xl font-poppins font-bold text-iemesp-900">Prompt e base de conhecimento do bot</h1>
      <p className="mt-2 text-slate-600">Editar aqui cria uma nova versão e já ativa ela. As versões antigas ficam guardadas abaixo.</p>

      {message && <p className="mt-4 text-sm text-iemesp-900">{message}</p>}
      {loading && <p className="mt-6 text-slate-500">Carregando...</p>}

      {!loading && (
        <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl bg-white p-5 shadow">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-poppins font-semibold text-iemesp-900">
                  Editando {versaoCarregada ? `(baseado na versão ${versaoCarregada})` : ''}
                </h2>
                <div className="flex gap-2 text-xs">
                  <input
                    value={modelo}
                    onChange={e => setModelo(e.target.value)}
                    className="w-40 rounded border border-slate-300 px-2 py-1"
                    placeholder="modelo"
                  />
                  <select
                    value={modoPadrao}
                    onChange={e => setModoPadrao(e.target.value as ConversaModo)}
                    className="rounded border border-slate-300 px-2 py-1"
                  >
                    <option value="automatico">Modo padrão: automático</option>
                    <option value="aprovacao">Modo padrão: aprovação</option>
                  </select>
                  <input
                    type="number"
                    value={horasPausa}
                    onChange={e => setHorasPausa(Number(e.target.value))}
                    className="w-24 rounded border border-slate-300 px-2 py-1"
                    title="Horas de pausa quando humano assume"
                  />
                </div>
              </div>

              <label className="mt-4 block text-xs font-semibold text-slate-500">Prompt de sistema</label>
              <textarea
                value={promptSistema}
                onChange={e => setPromptSistema(e.target.value)}
                rows={18}
                className="mt-1 w-full rounded border border-slate-300 p-3 font-mono text-xs"
              />

              <label className="mt-4 block text-xs font-semibold text-slate-500">Base de conhecimento</label>
              <textarea
                value={baseConhecimento}
                onChange={e => setBaseConhecimento(e.target.value)}
                rows={14}
                className="mt-1 w-full rounded border border-slate-300 p-3 font-mono text-xs"
              />

              <button
                onClick={salvarNovaVersao}
                disabled={salvando}
                className="mt-4 rounded-full bg-iemesp-900 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
              >
                {salvando ? 'Salvando...' : 'Salvar como nova versão (ativa agora)'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white p-4 shadow">
            <h2 className="font-poppins font-semibold text-iemesp-900">Histórico de versões</h2>
            <div className="mt-3 space-y-2">
              {versoes.map(v => (
                <div key={v.id} className={`rounded-xl border p-3 text-sm ${v.ativo ? 'border-emerald-300 bg-emerald-50' : 'border-slate-100'}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-iemesp-900">Versão {v.versao}{v.ativo ? ' · ativa' : ''}</span>
                    <button onClick={() => carregarNoEditor(v)} className="text-xs font-semibold text-iemesp-700 underline">
                      Carregar no editor
                    </button>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{new Date(v.created_at).toLocaleString('pt-BR')}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
