export * from "./enums";
export * from "./cities";
export * from "./branches";
export * from "./users";
export * from "./groups";
export * from "./group-members";
export * from "./events";
export * from "./attendance";
export * from "./materials";
export * from "./announcements";
export * from "./sessions";
export * from "./push-tokens";
import { relations } from "drizzle-orm";
import { cities } from "./cities";
import { branches } from "./branches";
import { users } from "./users";
import { groups } from "./groups";
import { groupMembers } from "./group-members";
import { events } from "./events";
import { attendance } from "./attendance";
import { materials } from "./materials";
import { announcements } from "./announcements";
import { sessions } from "./sessions";
import { pushTokens } from "./push-tokens";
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
    groupMemberships: many(groupMembers),
    ledGroups: many(groups),
    createdEvents: many(events),
    attendanceRecords: many(attendance, { relationName: "attendee" }),
    markedAttendances: many(attendance, { relationName: "marker" }),
    uploadedMaterials: many(materials),
    createdAnnouncements: many(announcements),
    sessions: many(sessions),
    pushTokens: many(pushTokens),
}));
export const groupsRelations = relations(groups, ({ one, many }) => ({
    branch: one(branches, {
        fields: [groups.branchId],
        references: [branches.id],
    }),
    leader: one(users, { fields: [groups.leaderId], references: [users.id] }),
    members: many(groupMembers),
    events: many(events),
    announcements: many(announcements),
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
export const announcementsRelations = relations(announcements, ({ one }) => ({
    group: one(groups, {
        fields: [announcements.groupId],
        references: [groups.id],
    }),
    creator: one(users, {
        fields: [announcements.createdBy],
        references: [users.id],
    }),
}));
export const sessionsRelations = relations(sessions, ({ one }) => ({
    user: one(users, {
        fields: [sessions.userId],
        references: [users.id],
    }),
}));
export const pushTokensRelations = relations(pushTokens, ({ one }) => ({
    user: one(users, {
        fields: [pushTokens.userId],
        references: [users.id],
    }),
}));
