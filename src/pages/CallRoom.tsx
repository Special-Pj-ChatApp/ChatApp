import { TextButton } from '../components/Button'
import { useNavigate } from 'react-router'
import { LocalPreview, useLocalCamera } from '@/features/call-room'
import styles from './CallRoom.module.css'

function CallRoomPage() {
    const navigate = useNavigate()
    const camera = useLocalCamera()

    return (
        <div className={styles.page}>
            <div className={styles.stage}>
                <div className={styles.videoSlot}>
                    {camera.status === 'loading' && <p>Requesting camera...</p>}
                    {camera.status === 'error' && (<p className={styles.error}>{camera.error}</p>)}
                    {camera.status === 'ready' && <LocalPreview stream={camera.stream} />}
                </div>
            </div>

            <div className={styles.controls}>
                <TextButton text='Leave' size={30} onClick={() => {navigate('/')}} />
            </div>
        </div>
    )
}

export default CallRoomPage