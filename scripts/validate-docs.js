#!/usr/bin/env node

/**
 * Documentation Validator
 * Checks if documentation files have been updated when relevant code changes
 * Usage: node scripts/validate-docs.js
 */

import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const DOC_FILES = [
  'README.md',
  'PROJECT_PLAN.md',
  'TECHNICAL_SPEC.md',
  'SETUP_GUIDE.md',
  'FEATURE_BACKLOG.md',
  'COMMIT_CONVENTIONS.md',
  'DOCUMENTATION_GUIDE.md'
];

const DOC_UPDATE_PATTERNS = {
  'README.md': [
    /feat\(/i,
    /fix\(/i,
    /docs\(/i,
    /chore\(deps\):/i,
    /build\(/i
  ],
  'PROJECT_PLAN.md': [
    /feat\(/i,
    /fix\(/i,
    /docs\(plan\):/i
  ],
  'TECHNICAL_SPEC.md': [
    /feat\(/i,
    /refactor\(/i,
    /docs\(spec\):/i,
    /api/i,
    /database/i,
    /schema/i
  ],
  'SETUP_GUIDE.md': [
    /chore\(deps\):/i,
    /build\(/i,
    /docs\(setup\):/i,
    /docker/i,
    /environment/i,
    /config/i
  ],
  'FEATURE_BACKLOG.md': [
    /feat\(/i,
    /docs\(plan\):/i
  ]
};

function getStagedFiles() {
  try {
    const output = execSync('git diff --cached --name-only', { encoding: 'utf8' });
    return output.trim().split('\n').filter(Boolean);
  } catch (error) {
    console.error('❌ Error getting staged files:', error.message);
    return [];
  }
}

function getCommitMessage() {
  try {
    const commitMsgFile = process.argv[2] || '.git/COMMIT_EDITMSG';
    if (fs.existsSync(commitMsgFile)) {
      return fs.readFileSync(commitMsgFile, 'utf8').trim();
    }
    
    // Try to get from git
    const output = execSync('git log -1 --pretty=%B', { encoding: 'utf8' });
    return output.trim();
  } catch (error) {
    return '';
  }
}

function checkDocTimestamps() {
  console.log('📄 Checking documentation timestamps...');
  
  const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const currentYear = new Date().getFullYear();
  const outdatedDocs = [];
  
  for (const docFile of DOC_FILES) {
    if (!fs.existsSync(docFile)) continue;
    
    const content = fs.readFileSync(docFile, 'utf8');
    const lastUpdatedMatch = content.match(/\*Last Updated: (\d{4}-\d{2}-\d{2})\*/);
    
    if (lastUpdatedMatch) {
      const lastUpdated = lastUpdatedMatch[1];
      const [year] = lastUpdated.split('-');
      
      if (parseInt(year) < currentYear - 1) {
        outdatedDocs.push({
          file: docFile,
          lastUpdated,
          severity: 'high'
        });
      } else if (parseInt(year) < currentYear) {
        outdatedDocs.push({
          file: docFile,
          lastUpdated,
          severity: 'medium'
        });
      }
    } else {
      outdatedDocs.push({
        file: docFile,
        lastUpdated: 'missing',
        severity: 'high'
      });
    }
  }
  
  return outdatedDocs;
}

function checkDocLinks() {
  console.log('🔗 Checking documentation links...');
  
  const brokenLinks = [];
  
  // Simple markdown link checker
  for (const docFile of DOC_FILES) {
    if (!fs.existsSync(docFile)) continue;
    
    const content = fs.readFileSync(docFile, 'utf8');
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)/g;
    let match;
    
    while ((match = linkRegex.exec(content)) !== null) {
      const [, text, link] = match;
      
      // Check for internal file links
      if (link.startsWith('./') || (!link.startsWith('http') && !link.startsWith('#') && !link.startsWith('mailto:'))) {
        const linkedFile = path.join(path.dirname(docFile), link);
        
        if (!fs.existsSync(linkedFile) && !fs.existsSync(linkedFile + '.md')) {
          brokenLinks.push({
            file: docFile,
            link,
            text
          });
        }
      }
    }
  }
  
  return brokenLinks;
}

function suggestDocUpdates(stagedFiles, commitMessage) {
  console.log('💡 Suggesting documentation updates...');
  
  const suggestions = [];
  const commitType = commitMessage.match(/^(\w+)/)?.[1] || '';
  const commitScope = commitMessage.match(/\(([^)]+)\)/)?.[1] || '';
  
  // Check for documentation-related commits
  if (commitType === 'docs') {
    console.log('✅ Commit is already documentation update');
    return suggestions;
  }
  
  // Check what files are being changed
  const changedSourceFiles = stagedFiles.filter(file => 
    file.endsWith('.ts') || 
    file.endsWith('.js') || 
    file.endsWith('.vue') ||
    file.endsWith('.sql') ||
    file.includes('docker-compose') ||
    file.includes('package.json')
  );
  
  if (changedSourceFiles.length > 0) {
    // Suggest updates based on commit type and scope
    if (commitType === 'feat' || commitType === 'fix') {
      suggestions.push('📋 Consider updating PROJECT_PLAN.md with feature status');
      suggestions.push('📚 Update FEATURE_BACKLOG.md if this completes a user story');
    }
    
    if (commitScope === 'api' || commitScope === 'db') {
      suggestions.push('🔧 Update TECHNICAL_SPEC.md with API/database changes');
    }
    
    if (commitScope === 'setup' || commitScope === 'docker' || stagedFiles.some(file => file.includes('docker')) || stagedFiles.some(file => file.includes('.env'))) {
      suggestions.push('⚙️ Update SETUP_GUIDE.md with environment/setup changes');
    }
    
    if (changedSourceFiles.some(file => file.includes('package.json') || file.includes('package-lock.json'))) {
      suggestions.push('📦 Update README.md tech stack and SETUP_GUIDE.md installation instructions');
    }
  }
  
  return suggestions;
}

function main() {
  console.log('🔍 Documentation Validation Check\n');
  
  const stagedFiles = getStagedFiles();
  const commitMessage = getCommitMessage();
  
  console.log(`📊 Staged files: ${stagedFiles.length}`);
  console.log(`📝 Commit message: ${commitMessage.substring(0, 50)}${commitMessage.length > 50 ? '...' : ''}\n`);
  
  // Check documentation timestamps
  const outdatedDocs = checkDocTimestamps();
  if (outdatedDocs.length > 0) {
    console.log('⚠️  Outdated documentation found:');
    outdatedDocs.forEach(doc => {
      console.log(`   ${doc.severity === 'high' ? '❌' : '⚠️'} ${doc.file} (last updated: ${doc.lastUpdated})`);
    });
    console.log('');
  } else {
    console.log('✅ All documentation has recent timestamps\n');
  }
  
  // Check documentation links
  const brokenLinks = checkDocLinks();
  if (brokenLinks.length > 0) {
    console.log('❌ Broken links found:');
    brokenLinks.forEach(link => {
      console.log(`   ${link.file}: "${link.text}" -> ${link.link}`);
    });
    console.log('');
  } else {
    console.log('✅ No broken links found\n');
  }
  
  // Suggest documentation updates
  const suggestions = suggestDocUpdates(stagedFiles, commitMessage);
  if (suggestions.length > 0) {
    console.log('💡 Documentation update suggestions:');
    suggestions.forEach(suggestion => console.log(`   ${suggestion}`));
    console.log('');
  }
  
  // Summary
  console.log('📋 Summary:');
  console.log(`   Documentation files: ${DOC_FILES.length}`);
  console.log(`   Outdated documents: ${outdatedDocs.length}`);
  console.log(`   Broken links: ${brokenLinks.length}`);
  console.log(`   Suggestions: ${suggestions.length}`);
  
  if (outdatedDocs.some(doc => doc.severity === 'high') || brokenLinks.length > 0) {
    console.log('\n❌ Documentation validation failed');
    console.log('   Please update documentation before committing');
    process.exit(1);
  } else if (suggestions.length > 0) {
    console.log('\n⚠️  Documentation validation passed with suggestions');
    console.log('   Consider updating documentation for better maintainability');
  } else {
    console.log('\n✅ Documentation validation passed');
  }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}

export { checkDocTimestamps, checkDocLinks, suggestDocUpdates, DOC_FILES };