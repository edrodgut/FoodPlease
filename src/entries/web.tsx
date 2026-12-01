import CustomerApp from '../components/CustomerApp'
import { catalog } from '../data/catalog'
export default function Entry() { return <CustomerApp {...catalog} mobilePreview={false} /> }
