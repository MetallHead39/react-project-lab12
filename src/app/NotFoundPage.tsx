import { Link } from 'react-router';
import { StateView } from '../shared/ui/StateView';

export default function NotFoundPage() {
  return (
    <StateView
      status="empty"
      title="404 — Page Not Found"
      description="The shelf or route you requested does not exist in Book Tracker."
      action={
        <Link to="/books" className="button button--primary button--md">
          Return to Catalog
        </Link>
      }
    />
  );
}
