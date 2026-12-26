# Hund

A small dog sim prototype: a Shiba in a half-furnished house. Show it a spot and it trots over, around the walls and through the doors. But if it's busy barking, digging or yawning, it finishes that first.

**There is a full version now: [Hund](https://mwmckenzie.github.io/hund/)** ([repository](https://github.com/mwmckenzie/hund)), with a furnished house, a yard and a dog with needs. This is the prototype it grew out of.

**[Meet the dog](https://mwmckenzie.github.io/hund-sim-prototype/)** (runs in your browser, about 39 MB to load)

![A low-poly Shiba in a living room with blue walls, a green floor and an orange couch](docs/hund.png)

## Controls

| | Mouse | Keyboard | Touch |
| --- | --- | --- | --- |
| **Send the dog** | right-click a spot | **C** calls it to the middle | tap a spot |
| **Move the camera** | drag, or left-click a spot | **W** **A** **S** **D** | drag |
| **Zoom** | **Ctrl** + scroll | **+** and **−** | pinch |

In full screen, the wheel zooms without **Ctrl** and the arrow keys move the camera too.

## What the dog does

- It knows 13 tricks, from barking to shaking a toy. When it stands around, it picks one at random, then rests for 5 to 10 seconds.
- A call waits until the trick is over. The page has a small model of these rules to play with.
- It plans its path around walls and furniture with Unity's navigation.
- The walking animation moves the dog (root motion), so its paws don't slide. It slows down for sharp turns and looks where it wants to go.

## What came next

The dog got its needs, a furnished house and a yard in [Hund](https://github.com/mwmckenzie/hund). The clock in the corner runs the dog's day at 60 times the normal speed.

## About this repository

A prototype from October 2024, made with Unity 6. This repository holds the web version, not the Unity project. The app is in `Build/`; the page around it is `index.html` and `page/`, plain HTML, CSS and JavaScript.

The controls were reworked for the browser in 2026, in the Unity project itself: dragging, W A S D, touch and an even zoom. `page/app.js` starts the app and connects it to the page: it keeps Unity from taking the mouse, wheel and keys of the whole page, and calls these methods of the app.

| Object | Method | |
| --- | --- | --- |
| `Raycaster` | `CallToCenter()` | calls the dog to the middle of the view |
| `Raycaster` | `GlideTo("x,z")` | moves the camera to a spot on the ground |
| `Raycaster` | `SetPointerInside(0 or 1)` | hides or shows the orange ring |
| `ComposerZoom` | `Zoom(notches)` | above 0 zooms in, below 0 zooms out |

For a new version, use **Tools > Build for the web** in the Unity project and copy the files from `Builds/DogSimPrototype_Web/Build` into `Build/`.

To run it on your own computer:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

Created by Matthew McKenzie. The dog, house and furniture are from the POLYGON packs by [Synty Studios](https://syntystore.com/). The font is [Fredoka](https://github.com/hafontia/Fredoka-One), under the SIL Open Font License.
