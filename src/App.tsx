import { Route, Routes, BrowserRouter } from 'react-router'
import './App.css'
import HomePage from './pages/HomePage'
import CallRoom from './pages/CallRoom'

function App() {

  return (
    <>
      <BrowserRouter>
      
        <Routes>
          <Route path='/' element={<HomePage />} />
          <Route path='/callroom' element={<CallRoom />} />
        </Routes>
      </BrowserRouter>
    </>
  )
}

export default App
