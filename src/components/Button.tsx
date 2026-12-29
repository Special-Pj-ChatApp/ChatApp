import type { GenericButtonProps } from "@/types/ui.types"

export function ImageButton(
    {image, text, size, type='button', children, style, ...rest} : GenericButtonProps) {

    return (
        <>
            <button type={type} style={{
                height: size,
                width: size,
                padding: size !== undefined ? 0 : undefined,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                ...style,
            }} {...rest}>
                {image && <img src={image} alt={text ?? ''}
                style={{width: '100%', height: '100%', objectFit: 'contain'}}></img>}
                {children}
            </button>
        </>
    )
}

export function TextButton(
    {text, size, type='button', children, style, ...rest} : GenericButtonProps) {
    
    return (
        <>
            <button type={type} style={{
                height: size,
                width: size,
                padding: size !== undefined ? '0 08px' : undefined,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #888',
                borderRadius: 4,
                ...style,
            }} {...rest}>
                {text}
                {children}
            </button>
        </>
    )
}