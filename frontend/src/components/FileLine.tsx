

export default function FileLine({name, isKept, onKeep}) {
    return (
        <div className='fileline-container'>
            <button
            type="button"
            className = {isKept ? "keep-btn choice-btn": "delete-btn choice-btn"}
            onClick={onKeep}
            >
            {isKept ? 'keeping' : 'deleting'}
            </button>
            <span className='fileline-txt'>{name}</span>
            
        </div>
    )

}