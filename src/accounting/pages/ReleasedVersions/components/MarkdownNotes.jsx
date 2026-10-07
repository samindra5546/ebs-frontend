// --- third-party packages ---
import { Fragment, useMemo } from 'react';

// --- local ---
import { parseMarkdown } from '../markdown';
import styles from '../releasedVersions.module.css';

/**
 * Renders release notes from the tree markdown.js produces. Every node becomes
 * a React element, so text is escaped by React itself - see markdown.js for
 * why that is the security model here.
 */

const renderInline = (tokens) =>
  tokens.map((token, index) => {
    switch (token.type) {
      case 'text':
        return <Fragment key={index}>{token.value}</Fragment>;
      case 'break':
        return <br key={index} />;
      case 'code':
        return (
          <code key={index} className={styles.mdInlineCode}>
            {token.value}
          </code>
        );
      case 'strong':
        return <strong key={index}>{renderInline(token.children)}</strong>;
      case 'em':
        return <em key={index}>{renderInline(token.children)}</em>;
      case 'strike':
        return <del key={index}>{renderInline(token.children)}</del>;
      case 'link':
        return (
          <a
            key={index}
            href={token.href}
            target="_blank"
            rel="noopener noreferrer">
            {renderInline(token.children)}
          </a>
        );
      default:
        return (
          <Fragment key={index}>{renderInline(token.children ?? [])}</Fragment>
        );
    }
  });

// The page already owns <h1>/<h2>; a note's `#` starts one level below.
const HEADING_TAG = { 1: 'h3', 2: 'h3', 3: 'h4', 4: 'h5', 5: 'h6', 6: 'h6' };

const ListBlock = ({ block }) => {
  const Tag = block.ordered ? 'ol' : 'ul';

  return (
    <Tag
      className={block.ordered ? styles.mdOrderedList : styles.mdList}
      start={block.ordered && block.start !== 1 ? block.start : undefined}>
      {block.items.map((item, index) => (
        <li key={index}>
          {renderInline(item.inline)}
          {item.sublist && <ListBlock block={item.sublist} />}
        </li>
      ))}
    </Tag>
  );
};

const renderBlocks = (blocks) =>
  blocks.map((block, index) => {
    switch (block.type) {
      case 'heading': {
        const Tag = HEADING_TAG[block.level];
        return (
          <Tag
            key={index}
            id={block.id}
            className={
              block.level <= 2 ? styles.mdSectionHeading : styles.mdHeading
            }>
            {renderInline(block.inline)}
          </Tag>
        );
      }
      case 'paragraph':
        return (
          <p key={index} className={styles.mdParagraph}>
            {renderInline(block.inline)}
          </p>
        );
      case 'list':
        return <ListBlock key={index} block={block} />;
      case 'quote':
        return (
          <blockquote key={index} className={styles.mdQuote}>
            {renderBlocks(block.blocks)}
          </blockquote>
        );
      case 'code':
        return (
          <pre key={index} className={styles.mdCodeBlock}>
            <code>{block.value}</code>
          </pre>
        );
      case 'rule':
        return <hr key={index} />;
      default:
        return null;
    }
  });

const MarkdownNotes = ({ source }) => {
  const blocks = useMemo(() => parseMarkdown(source), [source]);

  return (
    <div className={styles.markdown} data-testid="release-notes">
      {renderBlocks(blocks)}
    </div>
  );
};

export default MarkdownNotes;
