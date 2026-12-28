import { useState } from 'react'
import './App.css'
import { GenericButton } from './components/Button'
import ButtonIcon from './assets/react.svg'

function App() {
  const [size, setSize] = useState(30)
  return (
    <>
      <GenericButton image={ButtonIcon} size={size} onClick={() => {setSize(pSize => pSize * 2)}} />
    </>
  )
}

export default App
