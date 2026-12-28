import type { GenericButtonProps } from "@/types/ui.types"

export function GenericButton(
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