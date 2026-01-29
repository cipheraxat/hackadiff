import CandidateDetail from '../../../components/CandidateDetail'

export default function CandidateDetailPage({ params }) {
  return <CandidateDetail id={params.id} />
}