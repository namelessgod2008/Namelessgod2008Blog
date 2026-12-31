import { BrowserRouter, Route, Routes } from 'react-router'
import { AdminPage } from './pages/AdminPage'
import { HomePage } from './pages/HomePage'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/admin" element={<AdminPage />} />
                {/* 404 兜底：输入不存在的路径时显示 */}
                <Route path="*" element={<p style={{ textAlign: 'center', marginTop: 40 }}>404 页面不存在</p>} />
            </Routes>
        </BrowserRouter>
    )
}

export default App


