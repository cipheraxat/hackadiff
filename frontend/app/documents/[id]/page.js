import DocumentDetail from '../../../components/DocumentDetail'

export default function DocumentDetailPage({ params }) {
  return <DocumentDetail id={params.id} />
}