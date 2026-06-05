// ─── Table re-exports ─────────────────────────────────────────────────────────
export * from "./enums";
export * from "./cities";
export * from "./branches";
export * from "./users";
export * from "./accounts";
export * from "./groups";
export * from "./group-members";
export * from "./events";
export * from "./attendance";
export * from "./materials";
export * from "./announcements";
export * from "./sessions";
export * from "./event-groups";
export * from "./announcement-groups";

// ─── Relations ────────────────────────────────────────────────────────────────
import { relations } from "drizzle-orm";
import { cities } from "./cities";
import { branches } from "./branches";
import { users } from "./users";
import { accounts } from "./accounts";
import { groups } from "./groups";
import { groupMembers } from "./group-members";
import { events } from "./events";
import { attendance } from "./attendance";
import { materials } from "./materials";
import { announcements } from "./announcements";
import { sessions } from "./sessions";
import { eventGroups } from "./event-groups";
import { announcementGroups } from "./announcement-groups";

export const citiesRelations = relations(cities, ({ many }) => ({
  branches: many(branches),
}));

export const branchesRelations = relations(branches, ({ one, many }) => ({
  city: one(cities, { fields: [branches.cityId], references: [cities.id] }),
  users: many(users),
  groups: many(groups),
}));

export const usersRelations = relations(users, ({ one, many }) => ({
  branch: one(branches, {
    fields: [users.branchId],
    references: [branches.id],
  }),
  accounts: many(accounts),
  groupMemberships: many(groupMembers),
  ledGroups: many(groups),
  createdEvents: many(events),
  // Two relations to the same attendance table → disambiguate with relationName
  attendanceRecords: many(attendance, { relationName: "attendee" }),
  markedAttendances: many(attendance, { relationName: "marker" }),
  uploadedMaterials: many(materials),
  createdAnnouncements: many(announcements),
  sessions: many(sessions),
}));

export const accountsRelations = relations(accounts, ({ one }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
}));

export const groupsRelations = relations(groups, ({ one, many }) => ({
  branch: one(branches, {
    fields: [groups.branchId],
    references: [branches.id],
  }),
  leader: one(users, { fields: [groups.leaderId], references: [users.id] }),
  members: many(groupMembers),
  events: many(events),
  eventLinks: many(eventGroups),
  announcements: many(announcements),
  announcementLinks: many(announcementGroups),
}));

export const groupMembersRelations = relations(groupMembers, ({ one }) => ({
  group: one(groups, {
    fields: [groupMembers.groupId],
    references: [groups.id],
  }),
  user: one(users, { fields: [groupMembers.userId], references: [users.id] }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  group: one(groups, { fields: [events.groupId], references: [groups.id] }),
  creator: one(users, { fields: [events.createdBy], references: [users.id] }),
  attendanceRecords: many(attendance),
  materials: many(materials),
  eventGroups: many(eventGroups),
}));

export const eventGroupsRelations = relations(eventGroups, ({ one }) => ({
  event: one(events, {
    fields: [eventGroups.eventId],
    references: [events.id],
  }),
  group: one(groups, {
    fields: [eventGroups.groupId],
    references: [groups.id],
  }),
}));

export const attendanceRelations = relations(attendance, ({ one }) => ({
  event: one(events, { fields: [attendance.eventId], references: [events.id] }),
  user: one(users, {
    relationName: "attendee",
    fields: [attendance.userId],
    references: [users.id],
  }),
  marker: one(users, {
    relationName: "marker",
    fields: [attendance.markedBy],
    references: [users.id],
  }),
}));

export const materialsRelations = relations(materials, ({ one }) => ({
  event: one(events, { fields: [materials.eventId], references: [events.id] }),
  uploader: one(users, {
    fields: [materials.uploadedBy],
    references: [users.id],
  }),
}));

export const announcementsRelations = relations(announcements, ({ one, many }) => ({
  group: one(groups, {
    fields: [announcements.groupId],
    references: [groups.id],
  }),
  creator: one(users, {
    fields: [announcements.createdBy],
    references: [users.id],
  }),
  announcementGroups: many(announcementGroups),
}));

export const announcementGroupsRelations = relations(announcementGroups, ({ one }) => ({
  announcement: one(announcements, {
    fields: [announcementGroups.announcementId],
    references: [announcements.id],
  }),
  group: one(groups, {
    fields: [announcementGroups.groupId],
    references: [groups.id],
  }),
}));

export const sessionsRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));
