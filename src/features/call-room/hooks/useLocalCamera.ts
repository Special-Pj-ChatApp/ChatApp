import { useState, useEffect } from 'react'

type LocalCameraState =
    | { status: 'loading'; stream: null; error: null }
    | { status: 'ready'; stream: MediaStream; error: null }
    | { status: 'error'; stream: null; error: string }

function useLocalCamera() {
    const [cameraState, setCameraState] = useState<LocalCameraState>(
        { status: 'loading', stream: null, error: null })
    
    useEffect(() => {
        let activeStream : MediaStream | null = null
        let cancelled = false

        async function startCamera() {
            if (!navigator.mediaDevices?.getUserMedia) {
                console.error('Camera API unavailable (require https or localhost)')
                setCameraState({ status: 'error', stream: null, error: 'Camera API unavailable (require https or localhost)' })
                return
            }

            try {
                const mediaStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: false
                })

                if (cancelled) {
                    mediaStream.getTracks().forEach((track) => track.stop())
                    return
                }

                activeStream = mediaStream
                setCameraState({ status: 'ready', stream: mediaStream, error: null })

            } catch(err) {
                if (!cancelled) {
                    setCameraState({ status: 'error', stream: null, error: err instanceof Error ? err.name : 'Unable to access camera' })
                }
            }
        }

        startCamera()

        return () => {
            cancelled = true
            activeStream?.getTracks().forEach((track) => track.stop())
        }
    }, [])

    return cameraState
}

export default useLocalCamera