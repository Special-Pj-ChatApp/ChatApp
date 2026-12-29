import { ImageButton, TextButton } from '../components/Button'
import ButtonIcon from '../assets/react.svg'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

function HomePage() {
  const [size, setSize] = useState(30)
  const navigate = useNavigate()

  return (
    <>
      <ImageButton image={ButtonIcon} size={size} onClick={() => {setSize(pSize => pSize * 2)}} />
      <TextButton size={size} text={'Press'} onClick={() => {navigate('/callroom')}}/>
    </>
  )
}

export default HomePage