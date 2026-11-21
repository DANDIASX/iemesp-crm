import React from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, RequireAuth } from './lib/auth'
import Layout from './components/Layout'
import LoginPage from './components/LoginPage'
import SetPasswordPage from './components/SetPasswordPage'
import PipelinePage from './components/PipelinePage'
import StudentsPage from './components/StudentsPage'
import StudentDetailPage from './components/StudentDetailPage'
import CuponsPage from './components/CuponsPage'
import TurmasPage from './components/TurmasPage'
import PainelPage from './components/PainelPage'
import BotTestePage from './components/BotTestePage'
import BotConfigPage from './components/BotConfigPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/definir-senha" element={<SetPasswordPage />} />
          <Route element={<RequireAuth />}>
            <Route element={<Layout />}>
              <Route path="/pipeline" element={<PipelinePage />} />
              <Route path="/alunos" element={<StudentsPage />} />
              <Route path="/alunos/:id" element={<StudentDetailPage />} />
              <Route path="/cupons" element={<CuponsPage />} />
              <Route path="/turmas" element={<TurmasPage />} />
              <Route path="/painel" element={<PainelPage />} />
              <Route path="/bot/testar" element={<BotTestePage />} />
              <Route path="/bot/config" element={<BotConfigPage />} />
            </Route>
          </Route>
          <Route path="/" element={<Navigate to="/pipeline" replace />} />
          <Route path="*" element={<Navigate to="/pipeline" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
