import { describe, expect, it } from 'vitest';
import type { ColourId } from '../src/colours';
import { highlightsMarkdown } from '../src/exportMarkdown';

const none = (): Record<ColourId, string> => ({
	red: '',
	orange: '',
	yellow: '',
	green: '',
	blue: '',
	purple: '',
});

describe('highlightsMarkdown', () => {
	it('groups by colour in order, labelled by meaning', () => {
		const meanings = { ...none(), yellow: 'Key concepts', green: 'Actionable' };
		const content = '==🟢do this==\n==plain idea==\n==🔴warn==\n==🟡key==';
		const { markdown, count } = highlightsMarkdown(content, meanings, '[[Note]]');
		expect(markdown).toBe(
			'Highlights from [[Note]]\n\n### Red\n\n- warn\n\n### Key concepts\n\n- plain idea\n- key\n\n### Actionable\n\n- do this\n',
		);
		expect(count).toBe(4);
	});

	it('falls back to the colour name for a blank meaning', () => {
		const { markdown } = highlightsMarkdown('==🔴x==', { ...none(), red: '   ' }, '[[N]]');
		expect(markdown).toContain('### Red\n');
	});

	it('counts zero when there are no highlights', () => {
		expect(highlightsMarkdown('nothing', none(), '[[N]]').count).toBe(0);
	});

	it('skips highlights inside fenced code', () => {
		const { count } = highlightsMarkdown('```\n==🔴no==\n```', none(), '[[N]]');
		expect(count).toBe(0);
	});
});
