<template>
  <svg class="start-diagram" viewBox="0 0 330 146" role="img" :aria-label="drawing ? 'The letter, with where the robot starts' : `Start ${robot.name} here`">
    <rect :x="box.x" :y="box.y" :width="box.size" :height="box.size" class="start-diagram__box" />

    <!-- Student version: robot at the start corner of an empty box -->
    <template v-if="!drawing">
      <text x="4" y="48" class="start-diagram__label">Start {{ robot.name }} here</text>
      <path d="M 70 66 C 95 88, 150 88, 188 74" class="start-diagram__arrow" />
      <path d="M 176 66 L 190 73 L 177 83" class="start-diagram__arrow" />
      <image
        :href="robot.image"
        :x="robotX - robotSize / 2"
        :y="robotY - robotSize / 2"
        :width="robotSize"
        :height="robotSize"
        :transform="`rotate(${90 - heading} ${robotX} ${robotY})`"
      />
    </template>

    <!-- Answer key: the letter itself, plus an arrowhead for the start position and heading -->
    <template v-else>
      <!-- Navigation-style arrowhead pointing at the start of the drawing: its tip just touches the
           first line's rounded end. Local +x is the way the robot faces (SVG rotates clockwise,
           headings are counter-clockwise). Drawn before the letter so any crossing stroke stays on top. -->
      <polygon
        class="start-diagram__start"
        :points="startArrowPoints"
        :transform="`translate(${robotX} ${robotY}) rotate(${-heading})`"
      />
      <g class="start-diagram__letter">
        <line
          v-for="(segment, index) of letterSegments"
          :key="index"
          :x1="segment.x1"
          :y1="segment.y1"
          :x2="segment.x2"
          :y2="segment.y2"
        />
      </g>
    </template>
  </svg>
</template>

<script>
// The robot is centred on the start point, so leave at least half its size (17) clear around
// the box: otherwise it's clipped when a letter starts on the top or right edge.
const box = {x: 214, y: 24, size: 90};
// Space between a drawn letter and the box edge
const LETTER_INSET = 12;
// Arrowhead behind the start point, pointing along the heading (+x). The letter's lines have
// round caps reaching 2 units (half their stroke) past the start, and the arrow's own rounded
// outline adds 0.75 at its tip, so a tip at x = -2.75 just touches the start of the drawing.
const START_ARROW_POINTS = '-2.75,0 -14.25,-3.5 -11.55,0 -14.25,3.5';

/**
 * "Start <robot> here" with a square standing in for the letter and the robot at its start
 * corner, facing its start direction.
 *
 * With a drawing (answer key), the label and robot are left out. The letter itself is drawn
 * in the square at its real proportions, with an arrowhead marking where the robot starts
 * and which way it faces.
 */
export default {
  props: {
    robot: {type: Object, required: true},
    placement: {type: Object, required: true},
    /** A ShapeDrawing to show inside the box, or null to leave it empty */
    drawing: {type: Object, default: null}
  },
  data(){
    return {box, robotSize: 34, startArrowPoints: START_ARROW_POINTS};
  },
  computed: {
    /** Maps the letter's grid units into the box: uniform scale, centred */
    letterTransform(){
      const {minX, minY, maxX, maxY} = this.drawing.bounds;
      const width = maxX - minX;
      const height = maxY - minY;
      const scale = (box.size - LETTER_INSET * 2) / Math.max(width, height, 1e-6);
      const offsetX = box.x + (box.size - width * scale) / 2 - minX * scale;
      const offsetY = box.y + (box.size - height * scale) / 2 - minY * scale;
      return (x, y) => [offsetX + x * scale, offsetY + y * scale];
    },
    letterSegments(){
      const map = this.letterTransform;
      return this.drawing.segments.map(({x1, y1, x2, y2}) => {
        const [mx1, my1] = map(x1, y1);
        const [mx2, my2] = map(x2, y2);
        return {x1: mx1, y1: my1, x2: mx2, y2: my2};
      });
    },
    robotPoint(){
      if(this.drawing){
        return this.letterTransform(this.drawing.start.x, this.drawing.start.y);
      }
      return [box.x + this.placement.x * box.size, box.y + this.placement.y * box.size];
    },
    robotX(){
      return this.robotPoint[0];
    },
    robotY(){
      return this.robotPoint[1];
    },
    heading(){
      return this.placement.heading;
    }
  }
}
</script>

<style scoped>
.start-diagram {
  display: block;
  overflow: visible;
}

.start-diagram__label {
  font-family: 'Gochi Hand', 'Comic Sans MS', cursive;
  font-size: 25px;
  fill: #111;
}

.start-diagram__arrow {
  fill: none;
  stroke: #111;
  stroke-width: 3.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.start-diagram__letter line {
  stroke: #111;
  stroke-width: 4;
  stroke-linecap: round;
}

/* Solid red; the matching stroke with round joins rounds off the corners */
.start-diagram__start {
  fill: var(--color-answer-key);
  stroke: var(--color-answer-key);
  stroke-width: 1.5;
  stroke-linejoin: round;
}

.start-diagram__box {
  fill: none;
  stroke: #333;
  stroke-width: 1.2;
  stroke-dasharray: 1.5 2.5;
}
</style>
