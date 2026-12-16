import {
  chatHref,
  conversationHref,
  getDonorsWithoutInvitation,
  isChatClosed,
  markWithdrawnDonors,
} from '../request-chats';

describe('chatHref', () => {
  it('opens the chat of a request', () => {
    expect(chatHref('request-1')).toBe('/(activity)/chat/request-1');
  });

  it('names the donor, because each donor has a separate chat', () => {
    expect(chatHref('request-1', 'donor-2')).toBe('/(activity)/chat/request-1?donorId=donor-2');
  });
});

describe('conversationHref', () => {
  it('marks the id as a chat id, so the screen does not treat it as a request', () => {
    expect(conversationHref('chat-1')).toBe('/(activity)/chat/chat-1?by=chat');
  });
});

describe('getDonorsWithoutInvitation', () => {
  it('returns the donors who accepted on their own', () => {
    const acceptances = [{ donorId: 'invited' }, { donorId: 'direct' }];

    expect(getDonorsWithoutInvitation(acceptances, [{ donorId: 'invited' }])).toEqual([
      { donorId: 'direct' },
    ]);
  });

  it('returns every donor while nobody was invited', () => {
    expect(getDonorsWithoutInvitation([{ donorId: 'direct' }], undefined)).toEqual([
      { donorId: 'direct' },
    ]);
  });
});

describe('markWithdrawnDonors', () => {
  it('marks an accepted donor who is no longer on the request, whose chat cannot be opened', () => {
    const invitations = [
      { donorId: 'stayed', status: 'ACCEPTED' },
      { donorId: 'left', status: 'ACCEPTED' },
      { donorId: 'waiting', status: 'PENDING' },
    ];

    expect(markWithdrawnDonors(invitations, [{ donorId: 'stayed' }]).map((i) => i.status)).toEqual([
      'ACCEPTED',
      'WITHDRAWN',
      'PENDING',
    ]);
  });
});

describe('isChatClosed', () => {
  it('prefers the refreshed conversation over the one the screen opened with', () => {
    const opened = { chatId: 'chat-1', status: 'ACTIVE' };
    expect(isChatClosed(opened, [{ chatId: 'chat-1', status: 'CLOSED' }])).toBe(true);
    expect(isChatClosed(opened, [{ chatId: 'chat-2', status: 'CLOSED' }])).toBe(false);
  });

  it('falls back to the opened chat, and treats an unknown chat as open', () => {
    expect(isChatClosed({ chatId: 'chat-1', status: 'CLOSED' }, undefined)).toBe(true);
    expect(isChatClosed(undefined, undefined)).toBe(false);
  });
});
