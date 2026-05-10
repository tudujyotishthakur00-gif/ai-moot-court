import React, { useState, useMemo } from 'react';
import {
  Box,
  Typography,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  ToggleButtonGroup,
  ToggleButton,
  useTheme,
  Divider,
  Tooltip,
  IconButton,
} from '@mui/material';
import {
  CheckCircle,
  Cancel,
  Warning,
  Folder,
  Bookmark,
  Gavel,
  Block,
  Info,
  Close,
} from '@mui/icons-material';
import type { Exhibit } from '@lib/evidence/evidenceTypes';
import { AdmissibilityStatus } from '@lib/evidence/evidenceTypes';
import type { AnyHearingEvent } from '@lib/hearing-state/hearingStateTypes';

interface EvidencePanelProps {
  exhibits: readonly Exhibit[];
  hearingEvents: readonly AnyHearingEvent[];
}

const getStatusProps = (status: AdmissibilityStatus) => {
  switch (status) {
    case AdmissibilityStatus.ADMITTED:
      return { label: 'Admitted', color: 'success', icon: <CheckCircle /> } as const;
    case AdmissibilityStatus.REJECTED:
      return { label: 'Rejected', color: 'error', icon: <Cancel /> } as const;
    case AdmissibilityStatus.CHALLENGED:
      return { label: 'Challenged', color: 'warning', icon: <Warning /> } as const;
    case AdmissibilityStatus.REFERENCED:
      return { label: 'Referenced', color: 'info', icon: <Bookmark /> } as const;
    case AdmissibilityStatus.FILED:
    default:
      return { label: 'Filed', color: 'default', icon: <Folder /> } as const;
  }
};

const formatTimestamp = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const EvidenceDetailDialog: React.FC<{
  exhibit: Exhibit | null;
  hearingEvents: readonly AnyHearingEvent[];
  onClose: () => void;
}> = ({ exhibit, hearingEvents, onClose }) => {
  const relatedEvents = useMemo(() => {
    if (!exhibit) return [];
    // Find events related to this exhibit
    return hearingEvents
      .filter(event => {
        if (event.type === 'EVIDENCE_DECISION' && event.payload.exhibitId === exhibit.exhibitId) {
          return true;
        }
        // Heuristic: Check if an objection justification mentions the exhibit number
        if (event.type === 'OBJECTION_RAISED' && event.payload.justification.includes(exhibit.exhibitNumber)) {
          return true;
        }
        return false;
      })
      .sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  }, [exhibit, hearingEvents]);

  if (!exhibit) return null;

  const status = getStatusProps(exhibit.admissibilityStatus);

  return (
    <Dialog open={!!exhibit} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        Exhibit {exhibit.exhibitNumber}: {exhibit.title}
        <IconButton onClick={onClose}><Close /></IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Chip label={status.label} color={status.color} icon={status.icon} sx={{ mb: 2 }} />
        <Typography variant="body1" paragraph>{exhibit.description}</Typography>
        <Divider sx={{ my: 2 }} />
        <Typography variant="subtitle2" gutterBottom>Details</Typography>
        <Typography variant="body2">Filed by: {exhibit.submittedBy}</Typography>
        <Typography variant="body2">Category: {exhibit.category}</Typography>
        <Typography variant="body2">Filed at: {new Date(exhibit.filingTimestamp).toLocaleString()}</Typography>

        {exhibit.judicialNotes.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>Judicial Notes</Typography>
            <List dense>
              {exhibit.judicialNotes.map((note, index) => (
                <ListItem key={index}>
                  <ListItemIcon><Gavel fontSize="small" /></ListItemIcon>
                  <ListItemText primary={note} />
                </ListItem>
              ))}
            </List>
          </>
        )}

        {relatedEvents.length > 0 && (
          <>
            <Divider sx={{ my: 2 }} />
            <Typography variant="subtitle2" gutterBottom>Objection & Ruling History</Typography>
            <List dense>
              {relatedEvents.map(event => (
                <ListItem key={event.eventId}>
                  <ListItemIcon>
                    {event.type === 'OBJECTION_RAISED' ? <Block color="warning" /> : <Gavel color="primary" />}
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      event.type === 'OBJECTION_RAISED'
                        ? `Objection: ${event.payload.objectionType}`
                        : `Ruling: ${event.payload.status.toUpperCase()}`
                    }
                    secondary={`${event.type === 'OBJECTION_RAISED' ? event.payload.justification : event.payload.reason || ''} (${formatTimestamp(event.timestamp)})`}
                  />
                </ListItem>
              ))}
            </List>
          </>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

/**
 * A UI panel to display and filter all evidence exhibits for a hearing.
 * Allows drilling down into details for each exhibit.
 */
export const EvidencePanel: React.FC<EvidencePanelProps> = ({ exhibits, hearingEvents }) => {
  const theme = useTheme();
  const [statusFilter, setStatusFilter] = useState<AdmissibilityStatus[]>(() => Object.values(AdmissibilityStatus));
  const [selectedExhibit, setSelectedExhibit] = useState<Exhibit | null>(null);

  const handleFilterChange = (event: React.MouseEvent<HTMLElement>, newStatuses: AdmissibilityStatus[]) => {
    if (newStatuses.length > 0) {
      setStatusFilter(newStatuses);
    }
  };

  const filteredExhibits = useMemo(() => {
    return exhibits
      .filter(exhibit => statusFilter.includes(exhibit.admissibilityStatus))
      .sort((a, b) => a.exhibitNumber.localeCompare(b.exhibitNumber, undefined, { numeric: true }));
  }, [exhibits, statusFilter]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        bgcolor: theme.palette.background.paper,
      }}
    >
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6" component="h2">Evidence Registry</Typography>
        <ToggleButtonGroup
          value={statusFilter}
          onChange={handleFilterChange}
          aria-label="filter by status"
          size="small"
          sx={{ mt: 1, flexWrap: 'wrap' }}
        >
          <ToggleButton value={AdmissibilityStatus.ADMITTED} aria-label="admitted">Admitted</ToggleButton>
          <ToggleButton value={AdmissibilityStatus.REJECTED} aria-label="rejected">Rejected</ToggleButton>
          <ToggleButton value={AdmissibilityStatus.CHALLENGED} aria-label="challenged">Challenged</ToggleButton>
          <ToggleButton value={AdmissibilityStatus.FILED} aria-label="filed">Filed</ToggleButton>
          <ToggleButton value={AdmissibilityStatus.REFERENCED} aria-label="referenced">Referenced</ToggleButton>
        </ToggleButtonGroup>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        <List>
          {filteredExhibits.length === 0 ? (
            <ListItem>
              <ListItemText primary="No exhibits match the current filter." sx={{ color: 'text.secondary' }} />
            </ListItem>
          ) : (
            filteredExhibits.map(exhibit => {
              const status = getStatusProps(exhibit.admissibilityStatus);
              const isReferenced = exhibit.admissibilityStatus === AdmissibilityStatus.REFERENCED;

              return (
                <ListItem
                  key={exhibit.exhibitId}
                  disablePadding
                  secondaryAction={
                    <Tooltip title={status.label}>
                      <Chip
                        icon={status.icon}
                        label={exhibit.exhibitNumber}
                        color={status.color}
                        size="small"
                        variant="outlined"
                      />
                    </Tooltip>
                  }
                >
                  <ListItemButton
                    onClick={() => setSelectedExhibit(exhibit)}
                    sx={{
                      borderLeft: isReferenced ? `4px solid ${theme.palette.info.main}` : 'none',
                      pl: isReferenced ? 1.5 : 2,
                    }}
                  >
                    <ListItemIcon>
                      <Info />
                    </ListItemIcon>
                    <ListItemText
                      primary={exhibit.title}
                      secondary={exhibit.description.substring(0, 80) + '...'}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })
          )}
        </List>
      </Box>

      <EvidenceDetailDialog
        exhibit={selectedExhibit}
        hearingEvents={hearingEvents}
        onClose={() => setSelectedExhibit(null)}
      />
    </Box>
  );
};