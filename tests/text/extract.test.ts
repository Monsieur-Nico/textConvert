import { describe, expect, it } from 'vitest';
import {
  extractEmails,
  extractHashtags,
  extractMentions,
  extractPhoneNumbers,
  extractUrls,
} from '../../src/textConvert';

describe('#extractEmails', () => {
  it('should extract multiple emails from a sentence', () => {
    expect(
      extractEmails('Contact us at hello@example.com or support@example.org for help.'),
    ).toEqual(['hello@example.com', 'support@example.org']);
  });

  it('should strip a trailing sentence-ending period', () => {
    expect(extractEmails('Email me at hello@example.com.')).toEqual(['hello@example.com']);
  });

  it('should strip surrounding parentheses and trailing commas', () => {
    expect(extractEmails('(hello@example.com) works, so does support@example.org,')).toEqual([
      'hello@example.com',
      'support@example.org',
    ]);
  });

  it('should ignore invalid candidates', () => {
    expect(extractEmails('Bad ones: @example.com, plainaddress, user@')).toEqual([]);
  });

  it('should reject a domain with no dot even though it is character-class valid', () => {
    expect(extractEmails('Contact user@localhost for help.')).toEqual([]);
  });

  it('should return an empty array when there are no emails', () => {
    expect(extractEmails('No emails here.')).toEqual([]);
  });

  it('should return an empty array for empty input', () => {
    expect(extractEmails('')).toEqual([]);
  });
});

describe('#extractPhoneNumbers', () => {
  it('should preserve formatting and order across local and international numbers', () => {
    expect(extractPhoneNumbers('Call 555-123-4567 or +1-202-555-0173')).toEqual([
      '555-123-4567',
      '+1-202-555-0173',
    ]);
  });

  it('should keep repeated numbers and internal dots but strip a final period', () => {
    expect(extractPhoneNumbers('Try 202.555.0173, then 202.555.0173.')).toEqual([
      '202.555.0173',
      '202.555.0173',
    ]);
  });

  it('should skip short local numbers and keep valid matches in the same text', () => {
    expect(extractPhoneNumbers('Call 5550173 or (202) 555 0173.')).toEqual(['(202) 555 0173']);
  });

  it.each(['', 'No phone numbers here.', null, undefined])('should return [] for %j', (text) => {
    expect(extractPhoneNumbers(text as string)).toEqual([]);
  });
});

describe('#extractUrls', () => {
  it('should extract multiple URLs from a sentence', () => {
    expect(
      extractUrls('Check out https://example.com and http://another.example.org/path for details.'),
    ).toEqual(['https://example.com', 'http://another.example.org/path']);
  });

  it('should strip a trailing sentence-ending period', () => {
    expect(extractUrls('Visit https://example.com.')).toEqual(['https://example.com']);
  });

  it('should exclude surrounding parentheses, quotes, and angle brackets', () => {
    expect(extractUrls('(see https://example.com/path) for more')).toEqual([
      'https://example.com/path',
    ]);
    expect(extractUrls('Quoted: "https://example.com" and <https://example.org>')).toEqual([
      'https://example.com',
      'https://example.org',
    ]);
  });

  it('should ignore non-http(s) protocols', () => {
    expect(extractUrls('Bad ones: ftp://example.com, not a url')).toEqual([]);
  });

  it('should return an empty array when there are no URLs', () => {
    expect(extractUrls('No urls here.')).toEqual([]);
  });

  it('should return an empty array for empty input', () => {
    expect(extractUrls('')).toEqual([]);
  });
});

describe('#extractMentions', () => {
  it('should extract multiple mentions from a sentence', () => {
    expect(extractMentions('Thanks @jordan and @alex_dev for the review!')).toEqual([
      '@jordan',
      '@alex_dev',
    ]);
  });

  it('should keep the leading @ symbol', () => {
    expect(extractMentions('cc @octocat')).toEqual(['@octocat']);
  });

  it('should not match an email address as a mention', () => {
    expect(extractMentions('Contact user@example.com for help')).toEqual([]);
  });

  it('should extract a real mention even when an email is present too', () => {
    expect(extractMentions('email me at hello@example.com or ping @jordan')).toEqual(['@jordan']);
  });

  it('should include digits and underscores in the mention body', () => {
    expect(extractMentions('shoutout to @user_123')).toEqual(['@user_123']);
  });

  it('should stop a mention at punctuation, without needing separate stripping', () => {
    expect(extractMentions('Thanks, @jordan!')).toEqual(['@jordan']);
  });

  it('should return an empty array when there are no mentions', () => {
    expect(extractMentions('No mentions here.')).toEqual([]);
  });

  it('should return an empty array for empty input', () => {
    expect(extractMentions('')).toEqual([]);
  });
});

describe('#extractHashtags', () => {
  it('should extract multiple hashtags from a sentence', () => {
    expect(extractHashtags('Just shipped v2! #typescript #opensource #buildinpublic')).toEqual([
      '#typescript',
      '#opensource',
      '#buildinpublic',
    ]);
  });

  it('should keep the leading # symbol', () => {
    expect(extractHashtags('so much #hype')).toEqual(['#hype']);
  });

  it('should not match "C#" as a hashtag', () => {
    expect(extractHashtags('Written in C#')).toEqual([]);
  });

  it('should include digits and underscores in the hashtag body', () => {
    expect(extractHashtags('#web3 #the_best')).toEqual(['#web3', '#the_best']);
  });

  it('should return an empty array when there are no hashtags', () => {
    expect(extractHashtags('No hashtags here.')).toEqual([]);
  });

  it('should return an empty array for empty input', () => {
    expect(extractHashtags('')).toEqual([]);
  });
});
