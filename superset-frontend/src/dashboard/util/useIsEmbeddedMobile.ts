/**
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */
import { useEffect, useState } from 'react';
import { isEmbedded } from './isEmbedded';

const EMBEDDED_MOBILE_BREAKPOINT = 768;

/**
 * The dashboard grid has no responsive breakpoint of its own: chart tiles keep the
 * proportional width they were authored at on desktop no matter how narrow their
 * container gets. That's tolerable for native Superset viewing (rarely done on a phone),
 * but embedded dashboards (@superset-ui/embedded-sdk) commonly render inside a
 * full-width mobile iframe, where shrunk-to-a-sliver charts are unusable. This hook lets
 * grid components collapse to a single, full-width stacked layout in that specific case,
 * without touching native (non-embedded) dashboard rendering at any viewport size.
 */
export const useIsEmbeddedMobile = () => {
  const embedded = isEmbedded();
  const [isNarrow, setIsNarrow] = useState(
    () => embedded && window.innerWidth < EMBEDDED_MOBILE_BREAKPOINT,
  );

  useEffect(() => {
    if (!embedded) return undefined;
    const handleResize = () => {
      setIsNarrow(window.innerWidth < EMBEDDED_MOBILE_BREAKPOINT);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [embedded]);

  return embedded && isNarrow;
};
