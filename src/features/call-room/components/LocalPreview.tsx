import { useRef, useEffect } from 'react'
import styles from './LocalPreview.module.css'

type LocalPreviewProps = { stream: MediaStream | null }

function LocalPreview({ stream } : LocalPreviewProps) {
    const videoRef = useRef<HTMLVideoElement>(null)

    useEffect(() => {
        const videoEl = videoRef.current
        if (!videoEl) return

        videoEl.srcObject = stream

        return () => {
            videoEl.srcObject = null
        }
    }, [stream])

    return (
        <>
            <video ref={videoRef} autoPlay playsInline muted className={styles.video} />
            {/*<button onClick={() => {console.log(videoRef.current)}}>Video Ref Current</button>*/}
        </>
    )
}

export default LocalPreview