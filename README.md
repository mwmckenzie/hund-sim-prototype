# Hund

A small dog sim prototype: a Shiba in a half-furnished house. Show it a spot and it trots over, around the walls and through the doors. But if it's busy barking, digging or yawning, it finishes that first.

**[Meet the dog](https://mwmckenzie.github.io/hund-sim-prototype/)** (runs in your browser, about 35 MB to load)

![A low-poly Shiba in a living room with blue walls, a green floor and an orange couch](docs/hund.png)

## Controls

| | Mouse | Keyboard | Touch |
| --- | --- | --- | --- |
| **Send the dog** | right-click a spot | **C** calls it to the middle | tap a spot |
| **Move the camera** | drag, or left-click a spot | **W** **A** **S** **D** or arrows | drag |
| **Zoom** | click the house once, then scroll | **+** and **−** | pinch |

The keys work after you click the house. **Esc** lets the wheel scroll the page again.

## What the dog does

- It knows 13 tricks, from barking to shaking a toy. When it stands around, it picks one at random, then rests for 2 to 10 seconds.
- A call waits until the trick is over. The page has a small model of these rules to play with.
- It plans its path around walls and furniture with Unity's navigation.
- The walking animation moves the dog (root motion), so its paws don't slide. It slows down for sharp turns and looks where it wants to go.

## What was meant to come next

The code has the beginnings of a dog with needs: hunger and thirst that grow over time, and things in the house to sniff, chew, eat or destroy. A clock was meant to run the dog's day at 60 times the normal speed. In this version it stands still.

## About this repository

A prototype from October 2024, made with Unity 6. This repository holds the web version, not the Unity project. The app is in `Build/`; the page around it is `index.html` and `page/`, plain HTML, CSS and JavaScript.

The controls were fixed for the browser in 2026:

- **Zoom:** in a browser, Unity reports one notch of the wheel as 120, in the editor as 1. So one notch zoomed all the way in or out. The zoom step in `Build/DogSimPrototype_Web_20241020.data.unityweb` is now 120 times smaller (`ComposerZoomController._zoomStepSpeed`, from -2 to -1/60). **A new build from Unity needs the same change.**
- **Everything else:** `page/app.js` turns drags, keys, taps and pinches into the three things the app understands: right click, held left button and wheel.

To run it on your own computer:

```sh
python -m http.server 8000
```

Then open http://localhost:8000.

Created by Matthew McKenzie. The dog, house and furniture are from the POLYGON packs by [Synty Studios](https://syntystore.com/). The font is [Fredoka](https://github.com/hafontia/Fredoka-One), under the SIL Open Font License.
