import { Route, Routes, BrowserRouter } from 'react-router'
import './App.css'
import HomePage from './pages/HomePage'
import CallRoomPage from './pages/CallRoom'

function App() {

  return (
    <>
      <BrowserRouter>
      
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/callroom' element={<CallRoomPage />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
