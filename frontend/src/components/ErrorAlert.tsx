import { Alert } from 'react-bootstrap'

type Props = {
  message: string | null
  onClose: () => void
}

// alert błędu API / walidacji FE
export default function ErrorAlert({ message, onClose }: Props) {
  if (!message) return null
  return (
    <Alert variant="danger" dismissible onClose={onClose}>
      {message}
    </Alert>
  )
}