/**
 * @license
 * Copyright (c) 2017 Google Inc. All rights reserved.
 * This code may only be used under the BSD style license found at
 * http://polymer.github.io/LICENSE.txt
 * Code distributed by Google as part of this project is also
 * subject to an additional IP rights grant found at
 * http://polymer.github.io/PATENTS.txt
 */

window.db = {
  views: [
    {
      type: "Chat",
      name: "chats",
      model: [
        {
          name: "Claire",
          content: "Hello, "
        },
        {
          name: "Claire",
          content: "World;"
        },
        {
          name: "Moritz",
          content: "grüezi mitenand",
        }
      ]
    },
    {
      name: "person",
      type: "Person",
      model: [
        {
          name: "Claire"
        }
      ]
    }
  ]
};
