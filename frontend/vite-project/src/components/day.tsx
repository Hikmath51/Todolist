import { useState, useEffect } from "react"

function DateTime () {

    const [dateTime, setDateTime] = useState(new Date())

    useEffect(() => {
        const timer = setInterval(() => {
            setDateTime(new Date())
        }, 1000)

        return() => clearInterval(timer)
    }, [])

    return (
        <div>
            <p>{dateTime.toLocaleTimeString()}</p>
            <p style={{color:"#4dabf7"}}>{dateTime.toLocaleDateString()}</p>
        </div>
    );

}

export default DateTime;