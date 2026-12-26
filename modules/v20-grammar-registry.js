// One registry for the rules, deep links, exercise statistics and backups.
import {pilot} from './v20-grammar-pilot.js?v=qa-content-p2-20261226';
import {more} from './v20-grammar-more.js?v=qa-content-p2-20261226';
import {personalPronouns} from './v20-grammar-personalpronomen.js';
import {separableTopic} from './v20-grammar-separable.js';
import {tenseTopic} from './v20-grammar-tense.js?v=qa-content-p2-20261226';
const relatedTense=new Set(tenseTopic.relatedTopicIds);
const linkTenses=topic=>relatedTense.has(topic.id)?{...topic,relatedTopicIds:[...new Set([...(topic.relatedTopicIds??[]),tenseTopic.id])]}:topic;
export const grammarTopics=[...pilot,...more,personalPronouns,separableTopic].map(linkTenses).concat(tenseTopic);
export const newGrammarTopics=grammarTopics.filter(topic=>topic.standalone===true);
