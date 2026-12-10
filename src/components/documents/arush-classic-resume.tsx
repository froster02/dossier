import { Fragment, type ReactNode } from "react";

import { CitationText } from "@/components/citation";
import { cn } from "@/lib/cn";
import { documentLabels } from "@/lib/document-labels";
import { documentLanguage } from "@/lib/document-language";
import { resumeContent } from "@/lib/resume-content";
import { skillLine } from "@/lib/skill-groups";
import { resolveTheme } from "@/lib/themes";

import { Contact, DocumentPage, DocumentSection, plainUnit } from "./document-page";
import styles from "./document.module.css";
import own from "./arush-classic-resume.module.css";
import { CustomSectionItems, type ResumeDocumentProps } from "./resume-document";

/** Dossier has no field for this link, so the layout holds it. */
const LEETCODE_URL = "https://leetcode.com/u/froster02/";

const SEPARATOR = "  |  ";

/** A resume import can leave the word "null" in a field that was empty. */
const filled = (value: string) => (value.trim() === "null" ? "" : value.trim());

const webAddress = (link: string) => (/^https?:\/\//i.test(link) ? link : `https://${link}`);

/** "Mar 2025 – Present" as this layout writes it: "Mar 2025 to Present". */
const toDates = (dates: string) => dates.replace(" – ", " to ");

/**
 * The "Arush Classic" resume: a fixed layout of its own rather than a set of
 * theme settings. It shows the same units as ResumeDocument, so editing,
 * regenerating and refining them work as they do in every other theme.
 * Publications are its Achievements and Certifications.
 */
export function ArushClassicResume({ theme, profile, paper, layout, language, renderUnit = plainUnit, ...options }: ResumeDocumentProps) {
  const content = resumeContent(profile, options, documentLabels(language));
  const { lang, dir } = documentLanguage(language, [content.name, content.summary, ...content.experience.flatMap((role) => role.bullets)].join(" "));
  const { basics } = profile;
  const place = [basics.city, basics.country].map((part) => part.trim()).filter(Boolean).join(", ");
  const location = (id: string) => filled(profile.experience.find((entry) => entry.id === id)?.location ?? "");

  const details: ReactNode[] = [
    place,
    basics.email.trim() && <a href={`mailto:${basics.email.trim()}`}>{basics.email.trim()}</a>,
    basics.phone.trim(),
  ].filter(Boolean);
  const links = [
    { label: "LinkedIn", href: filled(basics.linkedin) },
    { label: "GitHub", href: filled(basics.website) },
    { label: "LeetCode", href: LEETCODE_URL },
  ].filter(({ href }) => href);

  return (
    <DocumentPage theme={resolveTheme(theme, layout)} paper={paper} lang={lang} dir={dir} className={own.page} label="Resume">
      <header className={own.header}>
        <h1 className={own.name}>{content.name}</h1>
        <p className={own.contacts}>
          {details.map((detail, index) => (
            <Fragment key={index}>
              {index > 0 && SEPARATOR}
              {detail}
            </Fragment>
          ))}
        </p>
        <p className={own.contacts}>
          {links.map(({ label, href }, index) => (
            <Fragment key={label}>
              {index > 0 && SEPARATOR}
              <a href={webAddress(href)}>{label}</a>
            </Fragment>
          ))}
        </p>
      </header>

      <div className={styles.columns}>
        <div className={cn(styles.column, own.column)}>
          {content.summary && (
            <DocumentSection title="Summary">
              {renderUnit({ id: "summary", children: <p className={own.text}>{content.summary}</p> })}
            </DocumentSection>
          )}

          {content.experience.length > 0 && (
            <DocumentSection title="Experience">
              {content.experience.map((role, index) => (
                <Fragment key={role.id}>
                  {renderUnit({
                    id: `experience:${role.id}`,
                    className: own.entry,
                    head: (
                      <>
                        {role.company !== content.experience[index - 1]?.company && (
                          <Row end={location(role.id)}>
                            <strong>{role.company}</strong>
                          </Row>
                        )}
                        <Row end={toDates(role.dates)}>
                          <em>{role.role}</em>
                        </Row>
                      </>
                    ),
                    children: role.bullets.length > 0 && <Bullets items={role.bullets} />,
                  })}
                </Fragment>
              ))}
            </DocumentSection>
          )}

          {content.projects.length > 0 && (
            <DocumentSection title="Projects">
              {content.projects.map((project) => (
                <Fragment key={project.id}>
                  {renderUnit({
                    id: `project:${project.id}`,
                    className: own.entry,
                    head: (
                      <p>
                        <strong>{project.name}</strong>
                        {filled(project.link) ? (
                          <>
                            {SEPARATOR}
                            <a href={webAddress(project.link)}>{project.link.includes("github.") ? "GitHub" : <Contact>{project.link}</Contact>}</a>
                          </>
                        ) : (
                          project.skills.length > 0 && `${SEPARATOR}${project.skills.join(", ")}`
                        )}
                      </p>
                    ),
                    children: project.bullets.length > 0 && (
                      <p className={own.text}>
                        <CitationText text={project.bullets.join(" ")} />
                      </p>
                    ),
                  })}
                </Fragment>
              ))}
            </DocumentSection>
          )}

          {content.skills && (
            <DocumentSection title="Technical Skills">
              {renderUnit({
                id: "skills",
                children: content.skills
                  .split("\n")
                  .map((line) => skillLine(line.trim()))
                  .filter(({ text }) => text)
                  .map(({ label, text }, index) => (
                    <p key={index}>
                      {label && <strong>{label}: </strong>}
                      {text.replaceAll(" · ", ", ")}
                    </p>
                  )),
              })}
            </DocumentSection>
          )}

          {content.education.length > 0 && (
            <DocumentSection title="Education">
              {content.education.map((entry) => (
                <Fragment key={entry.id}>
                  {renderUnit({
                    id: `education:${entry.id}`,
                    head: (
                      <Row end={toDates(entry.dates)}>
                        <strong>{entry.degree}</strong>
                        {entry.school && `, ${entry.school}`}
                      </Row>
                    ),
                    children: null,
                  })}
                </Fragment>
              ))}
            </DocumentSection>
          )}

          {content.publications.length > 0 && (
            <DocumentSection title="Achievements and Certifications">
              {content.publications.map((entry) => (
                <Fragment key={entry.id}>
                  {renderUnit({
                    id: `publication:${entry.id}`,
                    className: own.achievement,
                    children: <CitationText text={entry.citation} />,
                  })}
                </Fragment>
              ))}
            </DocumentSection>
          )}

          {content.customSections.map((section) => (
            <DocumentSection key={section.id} title={section.title}>
              <CustomSectionItems section={section} timeline={false} renderUnit={renderUnit} />
            </DocumentSection>
          ))}
        </div>
      </div>
    </DocumentPage>
  );
}

/** A line with its text at the start and a place or dates at the end. */
function Row({ end, children }: { end: string; children: ReactNode }) {
  return (
    <div className={own.row}>
      <p>{children}</p>
      {end && <span className={own.end}>{end}</span>}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className={own.bullets}>
      {items.map((item, index) => (
        <li key={index}>
          <CitationText text={item} />
        </li>
      ))}
    </ul>
  );
}
