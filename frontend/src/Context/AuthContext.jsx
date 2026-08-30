<<<<<<< HEAD
import React, { createContext, useState } from 'react'
export const authDataContext = createContext()

function AuthContext({children}) {
    let serverUrl = import.meta.env.VITE_SERVER_URL || (window.location.hostname === "localhost" ? "http://localhost:8000" : "https://airbnb-backend-coey.onrender.com")

    let [loading,setLoading]=useState(false)

    let value={
        serverUrl,loading,setLoading
    }
  return (
    <div>
     <authDataContext.Provider value={value}>
        {children}   
     </authDataContext.Provider> 
    </div>
  )
}

export default AuthContext

=======
import React, { createContext, useState } from 'react'
export const authDataContext = createContext()

function AuthContext({children}) {
    // Uses VITE_SERVER_URL if set, defaults to http://localhost:8000 when developing locally, and uses your live backend URL in production
    let serverUrl = import.meta.env.VITE_SERVER_URL || (window.location.hostname === "localhost" ? "http://localhost:8000" : "https://airbnb-backend-coey.onrender.com")

    let [loading, setLoading] = useState(false)

    let value = {
        serverUrl, loading, setLoading
    }

    return (
        <div>
            <authDataContext.Provider value={value}>
                {children}   
            </authDataContext.Provider> 
        </div>
    )
}

export default AuthContext
>>>>>>> 447cf1169eb76015c4efef7ab3079f6622f4794b
