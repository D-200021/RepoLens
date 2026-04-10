import GitHubExplainer from "./component/GitHubExplainer"
import AuthPage from "./component/AuthPage"
import { Routes, Route } from "react-router-dom"
import { useAuth } from "./hooks/useAuth"

function App() {
  const { signup, login } = useAuth()
  return (
    <Routes>
      <Route path="/" element={<AuthPage onRegister={signup} onLogin={login} />} />
      <Route path="/dashboard" element={<GitHubExplainer />} />
    </Routes>
  )
}

export default App