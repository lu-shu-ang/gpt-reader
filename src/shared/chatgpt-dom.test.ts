import { describe, expect, it } from "vitest";
import { findAssistantAnswers } from "./chatgpt-dom";
import { extractAnswerOutlines } from "./headings";

describe("ChatGPT assistant message discovery", () => {
  it("reads assistant headings from the current message markup, including writing blocks", () => {
    document.body.innerHTML = `
      <div data-app-action-timeline-scroll>
        <div data-turn-key="first">
          <div data-chatgpt-selection-message-id="question">
            <div data-markdown-text-style="user-message"><h1>用户输入的标题</h1></div>
          </div>
          <div data-chatgpt-selection-message-id="answer-one">
            <div data-markdown-text-style="assistant-message">
              <h2>回答一</h2>
              <div data-testid="chatgpt-writing-block"><div role="textbox"><h3>写作块小节</h3></div></div>
            </div>
          </div>
        </div>
        <div data-turn-key="second">
          <div data-chatgpt-selection-message-id="answer-two">
            <div data-markdown-text-style="assistant-message"><h2>回答二</h2></div>
          </div>
        </div>
      </div>
    `;

    const answers = findAssistantAnswers();
    expect(
      answers.map((answer) => answer.getAttribute("data-chatgpt-selection-message-id"))
    ).toEqual(["answer-one", "answer-two"]);
    expect(
      extractAnswerOutlines(answers).map((outline) => outline.headings.map((h) => h.text))
    ).toEqual([["回答一", "写作块小节"], ["回答二"]]);
  });

  it("keeps legacy answers and does not duplicate a message with both markers", () => {
    document.body.innerHTML = `
      <article data-message-author-role="assistant">
        <div data-chatgpt-selection-message-id="answer-one">
          <div data-markdown-text-style="assistant-message"><h2>旧版回答</h2></div>
        </div>
      </article>
      <div data-markdown-text-style="assistant-message"><h2>无消息包装层的回答</h2></div>
    `;

    const answers = findAssistantAnswers();
    expect(answers).toHaveLength(2);
    expect(answers[0].tagName).toBe("ARTICLE");
    expect(extractAnswerOutlines(answers).map((outline) => outline.headings[0].text)).toEqual([
      "旧版回答",
      "无消息包装层的回答"
    ]);
  });
});
