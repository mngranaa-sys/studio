
import { BreakdownView, BreakdownStatus } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Clock, Users, Wrench, CheckCircle2, Loader, CircleOff, PauseCircle, PlayCircle, Settings2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const getStatusBadgeVariant = (status: BreakdownStatus) => {
  switch (status) {
    case 'Ready to operate':
      return 'bg-green-500/20 text-green-400 border-green-500/30 hover:bg-green-500/30';
    case 'Under Progress':
      return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30 hover:bg-yellow-500/30';
    case 'Pending':
      return 'bg-orange-500/20 text-orange-400 border-orange-500/30 hover:bg-orange-500/30';
    case 'Maintenance started':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30';
    case 'Maintenance not started yet':
      return 'bg-gray-500/20 text-gray-400 border-gray-500/30 hover:bg-gray-500/30';
    default:
      return 'default';
  }
};

const StatusIcon: React.FC<{ status: BreakdownStatus }> = ({ status }) => {
    switch (status) {
        case 'Ready to operate': return <CheckCircle2 className="text-green-400" />;
        case 'Under Progress': return <Loader className="animate-spin" />;
        case 'Pending': return <PauseCircle />;
        case 'Maintenance started': return <PlayCircle className="text-blue-400" />;
        case 'Maintenance not started yet': return <CircleOff className="text-gray-400" />;
        default: return null;
    }
}

interface BreakdownCardProps {
  breakdown: BreakdownView;
  onClick: () => void;
}

export default function BreakdownCard({ breakdown, onClick }: BreakdownCardProps) {
  return (
    <Card onClick={onClick} className="cursor-pointer hover:border-primary transition-colors group">
      <CardHeader>
        <div className="flex justify-between items-start">
            <CardTitle className="text-lg font-headline mb-2">{breakdown.unitNo}</CardTitle>
            <Badge variant="outline" className={cn("text-xs", getStatusBadgeVariant(breakdown.status))}>
                <StatusIcon status={breakdown.status} />
                <span className='ml-2'>{breakdown.status}</span>
            </Badge>
        </div>
        <div className="space-y-1">
            <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Wrench className="w-4 h-4" />
                {breakdown.equipmentType}
            </p>
            <p className="text-sm text-muted-foreground flex items-center gap-2">
                <Settings2 className="w-4 h-4" />
                {breakdown.breakdownType}
            </p>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm mb-4 h-10 overflow-hidden">{breakdown.breakdownDetails}</p>
        <div className="flex justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{breakdown.duration}</span>
            </div>
            <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>{breakdown.team || 'Unassigned'}</span>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
