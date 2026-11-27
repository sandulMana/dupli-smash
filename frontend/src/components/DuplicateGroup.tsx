import '../App.css'
import FileLine from './FileLine'

type DuplicateGroupProps = {
    group: string[],
    keptPath: string,
    onKeep: any,
}
export default function DuplicateGroup({group, keptPath, onKeep}:DuplicateGroupProps) {
    
    return (
        <div className='duplicate-bg'>

        
        <details className="duplicate-group">
            
            <summary className='duplicate-header'>
            <span className="duplicate-chevron"></span>
            <span>{group[0].split('/').pop()}</span>
            <span className="duplicate-meta">{group.length} copies</span>
            </summary>
            <ul>
                {group.map((path => (
                    <li key={path}>
                        <FileLine
                            name={path.split('/').pop()}
                            isKept={keptPath == path}
                            onKeep={() => onKeep(path)}
                        />



                    </li>)))}
            </ul>
        </details>
        </div>
    )
}



