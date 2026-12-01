import { useLocation } from 'react-router-dom'

export function LocationProbe() {
  const { pathname } = useLocation()

  return <output data-testid="location">{pathname}</output>
}
