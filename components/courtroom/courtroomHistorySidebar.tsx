import React, { useMemo, useRef, useEffect } from 'react';
import {
  Box,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Chip,
  Divider,
  useTheme,
} from '@mui/material';
import {
  ExpandMore,
  Gavel,
  RecordVoiceOver,
  Block,
  CheckCircle,
  Cancel,
  Balance,
  MenuBook,
  History,
  Person,
} from '@mui/icons-material';
import type {
  AnyHearingEvent,
  ArgumentPayload,
  ObjectionPayload,
  EvidenceDecisionPayload,
  WitnessTestimonyPayload,
} from '@lib/hearing-state/hearingStateTypes';
import type { ProceduralEvent } from '@lib/procedural-timeline/proceduralTimelineTypes';
import { HearingStage } from '@lib/procedural-timeline/proceduralTimelineTypes';

interface CourtroomHistorySidebarProps {
  eventLog: readonly AnyHearingEvent[];
  proceduralHistory: readonly ProceduralEvent[];
  currentStage: HearingStage;
}

const formatTimestamp = (date: Date) =>
  date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

// --- Individual Event Renderers ---

const ArgumentItem = ({ event }: { event: AnyHearingEvent & { type: 'ARGUMENT_MADE' } }) => (
  <ListItem>
    <ListItemIcon>
      <RecordVoiceOver fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={
        <Typography variant="body2">
          <Box component="span" fontWeight="bold">
            {event.payload.speaker === 'advocate' ? 'Advocate' : 'Judge'}:
          </Box>{' '}
          {event.payload.text}
        </Typography>
      }
      secondary={formatTimestamp(event.timestamp)}
    />
  </ListItem>
);

const ObjectionItem = ({ event }: { event: AnyHearingEvent & { type: 'OBJECTION_RAISED' } }) => (
  <ListItem>
    <ListItemIcon>
      <Block color="warning" fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={
        <Typography variant="body2">
          Objection: <Box component="span" fontWeight="bold">{event.payload.objectionType}</Box>
        </Typography>
      }
      secondary={formatTimestamp(event.timestamp)}
    />
    {event.payload.isSustained !== null && (
      <Chip
        label={event.payload.isSustained ? 'Sustained' : 'Overruled'}
        color={event.payload.isSustained ? 'error' : 'success'}
        size="small"
      />
    )}
  </ListItem>
);

const EvidenceDecisionItem = ({ event }: { event: AnyHearingEvent & { type: 'EVIDENCE_DECISION' } }) => (
  <ListItem>
    <ListItemIcon>
      <Balance fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={
        <Typography variant="body2">
          Evidence: <Box component="span" fontStyle="italic">{event.payload.description}</Box>
        </Typography>
      }
      secondary={formatTimestamp(event.timestamp)}
    />
    <Chip
      label={event.payload.status}
      color={event.payload.status === 'admitted' ? 'success' : 'error'}
      size="small"
      icon={event.payload.status === 'admitted' ? <CheckCircle /> : <Cancel />}
    />
  </ListItem>
);

const WitnessTestimonyItem = ({ event }: { event: AnyHearingEvent & { type: 'WITNESS_TESTIMONY' } }) => (
  <ListItem>
    <ListItemIcon>
      <Person fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={
        <Typography variant="body2">
          <Box component="span" fontWeight="bold">
            {event.payload.witnessName}:
          </Box> "{event.payload.testimony.substring(0, 50)}..."
        </Typography>
      }
      secondary={`${event.payload.examinationType.replace('_', ' ')} - ${formatTimestamp(event.timestamp)}`}
    />
  </ListItem>
);

const JudicialRulingItem = ({ event }: { event: AnyHearingEvent & { type: 'JUDICIAL_REACTION' } }) => (
  <ListItem>
    <ListItemIcon>
      <Gavel color="primary" fontSize="small" />
    </ListItemIcon>
    <ListItemText
      primary={
        <Typography variant="body2">
          <Box component="span" fontWeight="bold">Judge:</Box> {event.payload.observation}
        </Typography>
      }
      secondary={formatTimestamp(event.timestamp)}
    />
  </ListItem>
);

const renderEvent = (event: AnyHearingEvent) => {
  switch (event.type) {
    case 'ARGUMENT_MADE':
      return <ArgumentItem key={event.eventId} event={event} />;
    case 'OBJECTION_RAISED':
      return <ObjectionItem key={event.eventId} event={event} />;
    case 'EVIDENCE_DECISION':
      return <EvidenceDecisionItem key={event.eventId} event={event} />;
    case 'WITNESS_TESTIMONY':
      return <WitnessTestimonyItem key={event.eventId} event={event} />;
    case 'JUDICIAL_REACTION':
      return <JudicialRulingItem key={event.eventId} event={event} />;
    // Add other event types here as needed
    default:
      return null;
  }
};

/**
 * A sidebar component that displays a comprehensive, auto-updating history
 * of the courtroom proceedings, grouped by procedural stage.
 */
export const CourtroomHistorySidebar: React.FC<CourtroomHistorySidebarProps> = ({
  eventLog,
  proceduralHistory,
  currentStage,
}) => {
  const theme = useTheme();
  const scrollRef = useRef<HTMLDivElement>(null);

  const groupedEvents = useMemo(() => {
    const groups = new Map<HearingStage, AnyHearingEvent[]>();
    proceduralHistory.forEach((pEvent, index) => {
      const stage = pEvent.stage;
      const startTime = pEvent.timestamp;
      const endTime = proceduralHistory[index + 1]?.timestamp ?? new Date();

      const eventsInStage = eventLog.filter(
        e => e.timestamp >= startTime && e.timestamp < endTime
      );
      if (eventsInStage.length > 0) {
        groups.set(stage, eventsInStage);
      }
    });
    return groups;
  }, [eventLog, proceduralHistory]);

  useEffect(() => {
    // Auto-scroll to the bottom on new events
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [eventLog.length]);

  const proceduralStages = Array.from(groupedEvents.keys());

  return (
    <Box
      ref={scrollRef}
      sx={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        bgcolor: theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100',
        borderLeft: `1px solid ${theme.palette.divider}`,
      }}
    >
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Typography variant="h6" component="h2" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <History /> Courtroom History
        </Typography>
      </Box>

      {proceduralStages.length === 0 && (
        <Typography sx={{ p: 2, color: 'text.secondary' }}>
          Hearing has not yet commenced.
        </Typography>
      )}

      {proceduralStages.map(stage => (
        <Accordion
          key={stage}
          defaultExpanded={stage === currentStage}
          disableGutters
          elevation={0}
          square
        >
          <AccordionSummary
            expandIcon={<ExpandMore />}
            sx={{
              bgcolor: stage === currentStage ? theme.palette.action.selected : 'transparent',
            }}
          >
            <ListItemIcon sx={{ minWidth: 32 }}>
              <MenuBook fontSize="small" color={stage === currentStage ? 'primary' : 'inherit'} />
            </ListItemIcon>
            <Typography variant="subtitle2" sx={{ textTransform: 'capitalize' }}>
              {stage.toLowerCase().replace(/_/g, ' ')}
            </Typography>
          </AccordionSummary>
          <AccordionDetails sx={{ p: 0 }}>
            <List dense>
              {groupedEvents.get(stage)?.map(event => renderEvent(event))}
            </List>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};