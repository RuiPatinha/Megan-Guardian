-- When the last SOS was sent, so the site can tell a second SOS from the first
ALTER TABLE children ADD COLUMN last_sos_at TIMESTAMP WITH TIME ZONE;

UPDATE children SET last_sos_at =
    (SELECT max(occurred_at) FROM events WHERE child_id = children.id AND type = 'ALERT');

-- An arrival at the end of a late trip
ALTER TABLE events ADD COLUMN late BOOLEAN NOT NULL DEFAULT FALSE;

-- Events are read in pages, from the newest id to the oldest
DROP INDEX events_newest_first;
CREATE INDEX events_newest_first ON events (child_id, id DESC);
