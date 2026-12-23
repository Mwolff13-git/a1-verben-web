// One registry for the rules, deep links, exercise statistics and backups.
import {pilot} from './v20-grammar-pilot.js?v=22-praep';
import {more} from './v20-grammar-more.js?v=20';
import {personalPronouns} from './v20-grammar-personalpronomen.js';
import {separableTopic} from './v20-grammar-separable.js';
export const grammarTopics=[...pilot,...more,personalPronouns,separableTopic];
export const newGrammarTopics=grammarTopics.filter(topic=>topic.standalone===true);
