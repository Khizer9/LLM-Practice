import Link from 'next/link'
import React from 'react'

const page = () => {

  const userData = [{
    id: 1,
    name: 'John Doe',
  }, {
    id: 2,
    name: 'Jane Smith',
  }]
  
  return (
    <div>
      History page

      {userData?.map((user) => (
        <div key={user.id}>
          <Link href={`/history/${user?.id}`}>{user.name}</Link>
        </div>
      ))}
    </div>
  )
}

export default page
