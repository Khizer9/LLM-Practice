
export default async function page({ params }: { params: any }) {
  const { id } = await params;
  return (
    <div>
      {id}
    </div>
  )
}

