<template>
  <span class="clue-text" v-html="html"></span>
</template>

<script>
import {clueHeadHtml} from "~/helpers/ClueFormat";

export default {
  props: {
    clue: {type: Object, required: true}
  },
  computed: {
    html(){
      return clueHeadHtml(this.clue);
    }
  }
}
</script>
