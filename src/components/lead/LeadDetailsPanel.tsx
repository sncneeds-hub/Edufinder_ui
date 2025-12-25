import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Lead } from '@/types/monetization';
import {
  Mail, Phone, Calendar, MapPin, GraduationCap, User, MessageSquare,
  ClipboardList, TrendingUp, Clock, CheckCircle2, X
} from 'lucide-react';
import { format } from 'date-fns';

interface LeadDetailsPanelProps {
  lead: Lead;
  onClose: () => void;
  onStatusChange: (status: Lead['status']) => void;
  onAddNote?: (note: string) => void;
  isLoading?: boolean;
}

export function LeadDetailsPanel({
  lead,
  onClose,
  onStatusChange,
  onAddNote,
  isLoading = false
}: LeadDetailsPanelProps) {
  const [note, setNote] = useState('');
  const [isAddingNote, setIsAddingNote] = useState(false);

  const statusColors: Record<Lead['status'], string> = {
    new: 'bg-blue-100 text-blue-800 border-blue-200',
    claimed: 'bg-amber-100 text-amber-800 border-amber-200',
    contacted: 'bg-purple-100 text-purple-800 border-purple-200',
    converted: 'bg-green-100 text-green-800 border-green-200',
    lost: 'bg-gray-100 text-gray-800 border-gray-200',
  };

  const statusIcons: Record<Lead['status'], any> = {
    new: Clock,
    claimed: CheckCircle2,
    contacted: Phone,
    converted: TrendingUp,
    lost: X,
  };

  const StatusIcon = statusIcons[lead.status];
  const getLeadScore = () => {
    if (!lead.score) return null;
    if (lead.score >= 80) return { label: 'Hot', color: 'text-red-600 bg-red-100' };
    if (lead.score >= 60) return { label: 'Warm', color: 'text-orange-600 bg-orange-100' };
    return { label: 'Cold', color: 'text-blue-600 bg-blue-100' };
  };

  const scoreInfo = getLeadScore();

  const handleAddNote = async () => {
    if (note.trim() && onAddNote) {
      setIsAddingNote(true);
      try {
        await onAddNote(note);
        setNote('');
      } finally {
        setIsAddingNote(false);
      }
    }
  };

  return (
    <div className="fixed inset-y-0 right-0 w-96 bg-white border-l border-gray-200 shadow-lg overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-white border-b border-gray-200 p-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Lead Details</h2>
        <Button variant="ghost" size="sm" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="p-4 space-y-6">
        {/* Lead Header */}
        <div className="space-y-3">
          <div>
            <h3 className="text-2xl font-bold">{lead.studentName}</h3>
            <div className="flex items-center gap-2 mt-2">
              <Badge className={statusColors[lead.status]} variant="outline">
                <StatusIcon className="w-3 h-3 mr-1" />
                {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
              </Badge>
              {scoreInfo && (
                <Badge className={scoreInfo.color}>
                  {scoreInfo.label} Lead ({lead.score})
                </Badge>
              )}
              {lead.verified && (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Verified
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Email</p>
                <p className="text-sm font-medium break-all">{lead.studentEmail}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Phone</p>
                <p className="text-sm font-medium">{lead.studentPhone}</p>
              </div>
            </div>
            {lead.metadata?.city && (
              <div className="flex items-center gap-3">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Location</p>
                  <p className="text-sm font-medium">
                    {lead.metadata.city}
                    {lead.metadata.state && `, ${lead.metadata.state}`}
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Academic Interest */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Academic Interest</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3">
              <GraduationCap className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-xs text-muted-foreground">Interested Course</p>
                <p className="text-sm font-medium">{lead.courseInterest}</p>
              </div>
            </div>
            {lead.metadata?.educationLevel && (
              <div className="flex items-center gap-3">
                <ClipboardList className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Education Level</p>
                  <p className="text-sm font-medium">{lead.metadata.educationLevel}</p>
                </div>
              </div>
            )}
            {lead.metadata?.urgency && (
              <div className="flex items-center gap-3">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <div className="flex-1">
                  <p className="text-xs text-muted-foreground">Urgency</p>
                  <p className="text-sm font-medium capitalize">{lead.metadata.urgency.replace('_', ' ')}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Lead Metadata */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Lead Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Source</p>
              <Badge variant="secondary" className="capitalize">{lead.source}</Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground mb-1">Date Received</p>
              <p className="text-sm font-medium">
                {format(new Date(lead.createdAt), 'PPP p')}
              </p>
            </div>
            {lead.claimedAt && (
              <div>
                <p className="text-xs text-muted-foreground mb-1">Claimed Date</p>
                <p className="text-sm font-medium">
                  {format(new Date(lead.claimedAt), 'PPP p')}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Message */}
        {lead.message && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Student Message
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">{lead.message}</p>
            </CardContent>
          </Card>
        )}

        {/* Add Note */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Add Internal Note</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              placeholder="Add follow-up notes, contact details, or next steps..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="min-h-24"
            />
            <Button
              onClick={handleAddNote}
              disabled={!note.trim() || isAddingNote}
              className="w-full"
            >
              {isAddingNote ? 'Adding note...' : 'Add Note'}
            </Button>
          </CardContent>
        </Card>

        {/* Status Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Change Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {(['new', 'claimed', 'contacted', 'converted', 'lost'] as const)
              .filter(status => status !== lead.status)
              .map(status => (
                <Button
                  key={status}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => onStatusChange(status)}
                  disabled={isLoading}
                >
                  Mark as {status.charAt(0).toUpperCase() + status.slice(1)}
                </Button>
              ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
