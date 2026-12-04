/**
 * What the Robot page's film tells the camera (src/pages/robot/film/Film.tsx writes it,
 * CameraRig reads it). Plain numbers, so this file needs no three.js.
 *   on    the page is playing as a film, not as a page to scroll
 *   push  0 to 1 through the current chapter: the camera creeps in during every shot
 */
export const film = { on: false, push: 0 }
