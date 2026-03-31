import { MissionsManagement } from './MissionsManagement';

export default function MissionsInternal({ onRefreshCounts, countMode }: { onRefreshCounts?: () => void; countMode?: 'active' | 'all' }) {
    return (
        <MissionsManagement type="internal_mission" onRefreshCounts={onRefreshCounts} countMode={countMode} />
    );
}
